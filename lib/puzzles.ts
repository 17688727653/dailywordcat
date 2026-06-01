import { unstable_noStore as noStore } from "next/cache";
import { getPuzzleDate } from "./dates";
import { samplePuzzle } from "./sample-puzzle";
import { createPublicSupabaseClient } from "./supabase";
import type { Puzzle, PuzzleCategory } from "./types";

type PuzzleRow = {
  date: string;
  words: string[];
  categories: PuzzleCategory[];
};

function isPuzzle(row: PuzzleRow | null): row is Puzzle {
  return Boolean(
    row &&
      typeof row.date === "string" &&
      Array.isArray(row.words) &&
      row.words.length === 16 &&
      Array.isArray(row.categories) &&
      row.categories.length === 4
  );
}

export async function getTodayPuzzle(): Promise<Puzzle> {
  noStore();

  const date = getPuzzleDate();
  const supabase = createPublicSupabaseClient();

  if (!supabase) {
    return { ...samplePuzzle, date };
  }

  const { data, error } = await supabase
    .from("puzzles")
    .select("date, words, categories")
    .eq("date", date)
    .maybeSingle<PuzzleRow>();

  if (error || !isPuzzle(data)) {
    return { ...samplePuzzle, date };
  }

  return data;
}
