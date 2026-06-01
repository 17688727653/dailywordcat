export const PUZZLE_TIME_ZONE = "Asia/Shanghai";

export function getPuzzleDate(now = new Date(), timeZone = PUZZLE_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(now);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Unable to format puzzle date");
  }

  return `${year}-${month}-${day}`;
}

export function formatPuzzleDay(date: string) {
  const parsed = new Date(`${date}T00:00:00+08:00`);

  return new Intl.DateTimeFormat("en-US", {
    timeZone: PUZZLE_TIME_ZONE,
    month: "short",
    day: "numeric"
  }).format(parsed);
}
