import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    const body = await req.json();
    const { song_id } = body;

    if (!song_id) {
      return NextResponse.json({ error: "song_id is required" }, { status: 400 });
    }

    // Cek user login
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Insert tracking
    const { error } = await supabase.from("user_song_tracking").insert({
      user_id: user.id,
      song_id,
      played_at: new Date().toISOString(),
    });

    if (error) {
      console.error("Error inserting tracking:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("API tracking error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
