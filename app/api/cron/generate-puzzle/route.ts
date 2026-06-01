import type { NextRequest } from "next/server";
import { getPuzzleDate } from "@/lib/dates";
import { generatePuzzleForDate } from "@/lib/generate-puzzle";
import { createServiceSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createServiceSupabaseClient();

  if (!supabase) {
    return Response.json(
      { success: false, error: "Missing Supabase service environment variables" },
      { status: 500 }
    );
  }

  const date = getPuzzleDate();
  const { data: existing, error: lookupError } = await supabase
    .from("puzzles")
    .select("date")
    .eq("date", date)
    .maybeSingle();

  if (lookupError) {
    return Response.json({ success: false, error: lookupError.message }, { status: 500 });
  }

  if (existing) {
    return Response.json({ success: true, created: false, date });
  }

  const puzzle = await generatePuzzleForDate(date);
  const { error } = await supabase.from("puzzles").upsert(
    {
      date: puzzle.date,
      words: puzzle.words,
      categories: puzzle.categories
    },
    { onConflict: "date" }
  );

  if (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }

  return Response.json({
    success: true,
    created: true,
    date,
    words: puzzle.words.length,
    categories: puzzle.categories.length
  });
}
