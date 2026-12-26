import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import {
  db,
  getSession,
  createSession,
  setSession,
  revokeSession,
  allowRequest,
} from "@/lib/server-session";

import { hashPassword, verifyPassword, validPassword } from "@/lib/password";

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function GET(req: NextRequest) {
  try {
    const member = await getSession(req);

    return NextResponse.json(
      { member },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return fail("Could not load account.", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!req.headers.get("content-type")?.includes("application/json")) {
      return fail("Invalid request.", 415);
    }

    const body = await req.json();

    if (body.action === "logout") {
      return await revokeSession(req);
    }

    // UPDATE PROFILE

    if (body.action === "profile") {
      const member = await getSession(req);

      if (!member) {
        return fail("Sign in first.", 401);
      }

      if (!(await allowRequest("profile", member.id, 60, 10))) {
        return fail("Too many requests.", 429);
      }

      const name =
        typeof body.name === "string" ? body.name.trim().slice(0, 20) : "";

      if (!name) {
        return fail("Enter a display name.");
      }

      const { data, error } = await db()
        .from("campfire_members")
        .update({ name })
        .eq("id", member.id)
        .select("id, code, name, account_handle")
        .single();

      if (error) throw error;

      return NextResponse.json({ member: data });
    }

    // CHANGE PASSWORD

    if (body.action === "password") {
      const member = await getSession(req);

      if (!member?.account_handle) {
        return fail("An account is required.", 401);
      }

      if (
        !validPassword(body.currentPassword) ||
        !validPassword(body.newPassword)
      ) {
        return fail("Passwords must contain 12–128 characters.");
      }

      if (
        !(await allowRequest("password-change", member.id, 60, 3)) ||
        !(await allowRequest("auth-global", "global", 60, 30))
      ) {
        return fail("Too many attempts. Try again shortly.", 429);
      }

      const { data, error } = await db()
        .from("campfire_members")
        .select("password_hash")
        .eq("id", member.id)
        .single();

      if (error) throw error;

      const valid = await verifyPassword(
        body.currentPassword,
        data.password_hash,
      );

      if (!valid) {
        return fail("Current password is incorrect.", 401);
      }

      const passwordHash = await hashPassword(body.newPassword);

      const session = createSession();

      const { data: updated, error: updateError } = await db()
        .from("campfire_members")
        .update({
          password_hash: passwordHash,
          session_hash: session.sessionHash,
        })
        .eq("id", member.id)
        .eq("password_hash", data.password_hash)
        .select("id, code, name, account_handle")
        .maybeSingle();

      if (updateError) throw updateError;

      if (!updated) {
        return fail("Account changed. Try again.", 409);
      }

      return setSession(NextResponse.json({ member: updated }), session.token);
    }

    if (!["login", "register"].includes(body.action)) {
      return fail("Invalid action.");
    }

    const handle =
      typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";

    if (!/^[a-z0-9_]{3,24}$/.test(handle)) {
      return fail("Use 3–24 letters, numbers or underscores.");
    }

    if (!validPassword(body.password)) {
      return fail("Password must contain 12–128 characters.");
    }

    if (
      !(await allowRequest("auth-global", "global", 60, 30)) ||
      !(await allowRequest("auth-account", handle, 60, 5))
    ) {
      return fail("Too many requests. Try again shortly.", 429);
    }

    const supabase = db();

    // LOGIN
    if (body.action === "login") {
      const { data, error } = await supabase
        .from("campfire_members")
        .select("id, password_hash")
        .eq("account_handle", handle)
        .maybeSingle();

      if (error) throw error;

      const valid = await verifyPassword(
        body.password,
        data?.password_hash ?? null,
      );

      if (!data || !valid) {
        return fail("Incorrect username or password.", 401);
      }

      const session = createSession();

      const { data: member, error: updateError } = await supabase
        .from("campfire_members")
        .update({ session_hash: session.sessionHash })
        .eq("id", data.id)
        .select("id, code, name, account_handle")
        .single();

      if (updateError) throw updateError;

      return setSession(NextResponse.json({ member }), session.token);
    }

    // REGISTER
    const existing = await getSession(req);

    if (existing?.account_handle) {
      return fail("You already have an account.", 409);
    }

    const passwordHash = await hashPassword(body.password);
    const session = createSession();

    let query;

    if (existing) {
      // Upgrade an existing guest account
      query = supabase
        .from("campfire_members")
        .update({
          account_handle: handle,
          password_hash: passwordHash,
          session_hash: session.sessionHash,
        })
        .eq("id", existing.id)
        .is("account_handle", null);
    } else {
      // Create a new account and squad
      const invite =
        typeof body.code === "string" ? body.code.trim().toUpperCase() : "";

      if (invite) {
        if (!/^[A-F0-9]{12}$/.test(invite)) {
          return fail("Invalid invitation code.");
        }

        const { data, error } = await supabase
          .from("campfire_members")
          .select("id")
          .eq("code", invite)
          .limit(1);

        if (error) throw error;
        if (!data?.length) return fail("Squad not found.", 404);
      }

      query = supabase.from("campfire_members").insert({
        name: handle.slice(0, 20),
        code: invite || randomBytes(6).toString("hex").toUpperCase(),
        account_handle: handle,
        password_hash: passwordHash,
        session_hash: session.sessionHash,
      });
    }

    const { data: member, error } = await query
      .select("id, code, name, account_handle")
      .single();

    if (error?.code === "23505") {
      return fail("Username unavailable.", 409);
    }

    if (error) throw error;

    return setSession(
      NextResponse.json({ member }, { status: 201 }),
      session.token,
    );
  } catch {
    return fail("Could not complete authentication.", 500);
  }
}
