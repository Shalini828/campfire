import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import {
  db,
  createSession,
  getSession,
  setSession,
  allowRequest,
} from "@/lib/server-session";

const today = () =>
  new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

// Retrieve the authenticated member's squad
export async function GET(req: NextRequest) {
  try {
    const member = await getSession(req);

    if (!member) {
      return fail("Join a squad first.", 401);
    }

    const { data, error } = await db()
      .from("campfire_members")
      .select("id, name, last_done")
      .eq("code", member.code);

    if (error) throw error;

    return NextResponse.json(
      data.map((m) => ({
        name: m.name,
        done: m.last_done === today(),
        you: m.id === member.id,
      })),
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return fail("Could not load your squad.", 500);
  }
}

// Create a squad, join a squad or record a check-in
export async function POST(req: NextRequest) {
  try {
    if (!req.headers.get("content-type")?.includes("application/json")) {
      return fail("Invalid request format.", 415);
    }

    const body = await req.json();

    if (body.action === "switch") {
      const member = await getSession(req);

      if (!member) {
        return fail("Sign in or join a squad first.", 401);
      }

      if (!(await allowRequest("squad-switch", member.id, 60, 5))) {
        return fail("Too many requests. Try again shortly.", 429);
      }

      if (!["create", "join"].includes(body.mode)) {
        return fail("Invalid squad action.");
      }

      let code = "";

      if (body.mode === "create") {
        code = randomBytes(6).toString("hex").toUpperCase();
      } else {
        code =
          typeof body.code === "string" ? body.code.trim().toUpperCase() : "";

        if (!/^[A-F0-9]{12}$/.test(code)) {
          return fail("Invalid invite code.");
        }

        const { data, error } = await db()
          .from("campfire_members")
          .select("id")
          .eq("code", code)
          .limit(1);

        if (error) throw error;

        if (!data?.length) {
          return fail("Squad not found.", 404);
        }
      }

      const { data, error } = await db()
        .from("campfire_members")
        .update({ code })
        .eq("id", member.id)
        .eq("code", member.code)
        .select("id, code")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        return fail("Squad membership changed. Try again.", 409);
      }

      return NextResponse.json(data);
    }

    if (body.action === "done") {
      const member = await getSession(req);

      if (!member) {
        return fail("Session expired.", 401);
      }

      if (body.expectedMemberId && body.expectedMemberId !== member.id) {
        return fail("Session mismatch.", 409);
      }

      const { error } = await db()
        .from("campfire_members")
        .update({ last_done: today() })
        .eq("id", member.id);

      if (error) throw error;

      return NextResponse.json({ ok: true });
    }
    const existing = await getSession(req);

    if (existing) {
      return NextResponse.json({
        id: existing.id,
        code: existing.code,
      });
    }

    if (!(await allowRequest("squad-join", "global", 60, 20))) {
      return fail("Too many requests. Try again shortly.", 429);
    }

    const name =
      typeof body.name === "string" ? body.name.trim().slice(0, 20) : "";

    if (!name) {
      return fail("Enter your nickname.");
    }

    const invite =
      typeof body.code === "string" ? body.code.trim().toUpperCase() : "";

    const code = invite || randomBytes(6).toString("hex").toUpperCase();

    if (invite) {
      if (!/^[A-F0-9]{12}$/.test(invite)) {
        return fail("Invalid invite code.");
      }

      const { data, error } = await db()
        .from("campfire_members")
        .select("id")
        .eq("code", invite)
        .limit(1);

      if (error) throw error;

      if (!data?.length) {
        return fail("Squad not found.", 404);
      }
    }

    const session = createSession();

    const { data, error } = await db()
      .from("campfire_members")
      .insert({
        name,
        code,
        session_hash: session.sessionHash,
        last_done: body.done === true ? today() : null,
      })
      .select("id, code")
      .single();

    if (error) throw error;

    const response = NextResponse.json({
      id: data.id,
      code: data.code,
    });

    return setSession(response, session.token);
  } catch {
    return fail("Could not complete your request.", 500);
  }
}
