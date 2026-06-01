import { DailySortGame } from "./components/daily-sort-game";
import { getTodayPuzzle } from "@/lib/puzzles";

export default async function Home() {
  const puzzle = await getTodayPuzzle();

  return <DailySortGame puzzle={puzzle} />;
}
