import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "campfire_session";
const SESSION_SECONDS = 30 * 24 * 60 * 60;

// Server-only database connection
export function db() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}

// Hash session tokens before database storage
function hash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Generate a secure anonymous session
export function createSession() {
  const expires = Date.now() + SESSION_SECONDS * 1000;
  const token = `${expires}.${randomBytes(32).toString("hex")}`;

  return {
    token,
    sessionHash: hash(token),
  };
}

// Store token in a protected browser cookie
export function setSession(
  response: NextResponse,
  token: string
) {
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });

  return response;
}

// Verify the current browser session
export async function getSession(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;

  if (!token) return null;

  if (!/^\d{13}\.[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const expires = Number(token.split(".")[0]);

  if (expires <= Date.now()) {
    return null;
  }

  const { data, error } = await db()
    .from("campfire_members")
    .select("id, code, name, last_done, account_handle")
    .eq("session_hash", hash(token))
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function allowRequest(
  scope: string,
  subject: string,
  seconds: number,
  limit: number
) {
  const window = Math.floor(Date.now() / (seconds * 1000));

  const { data, error } = await db().rpc(
    "campfire_allow_request",
    {
      p_scope: scope,
      p_subject: subject,
      p_window: window,
      p_limit: limit,
    }
  );

  if (error) throw error;

  return data === true;
}


export async function revokeSession(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;

  if (token) {
    const { error } = await db()
      .from("campfire_members")
      .update({ session_hash: null })
      .eq("session_hash", hash(token));

    if (error) throw error;
  }

  const response = NextResponse.json({ ok: true });

  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  return response;
}