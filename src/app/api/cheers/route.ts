import { NextRequest, NextResponse } from "next/server";
import {
  db,
  getSession,
  allowRequest,
} from "@/lib/server-session";
const messages = [
  "Nice work!",
  "Take your time!",
  "We are in this together!",
  "Enjoy your rest!",
];

export async function POST(req: NextRequest) {
  try {
    if (!(await allowRequest("cheer-send", "global", 60, 10))) {
      return NextResponse.json(
        { error: "Too many requests. Try again shortly." },
        { status: 429 }
      );
    }

    if (!req.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { error: "Invalid request format." },
        { status: 415 }
      );
    }

    const member = await getSession(req);

    if (!member) {
      return NextResponse.json(
        { error: "Join a squad first." },
        { status: 401 }
      );
    }

    const { action, message } = await req.json();
    const supabase = db();

    if (action === "send") {
      if (!messages.includes(message)) {
        return NextResponse.json(
          { error: "Invalid cheer." },
          { status: 400 }
        );
      }

      const { error } = await supabase
        .from("campfire_cheers")
        .insert({
          sender_id: member.id,
          code: member.code,
          message,
        });

      if (error) throw error;
    } else if (action !== "list") {
      return NextResponse.json(
        { error: "Invalid action." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("campfire_cheers")
      .select("id, message, created_at")
      .eq("code", member.code)
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) throw error;

    return NextResponse.json(
      { cheers: data },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not connect to cheers." },
      { status: 500 }
    );
  }
}