export type PuzzleCategory = {
  title: string;
  words: string[];
};

export type Puzzle = {
  date: string;
  words: string[];
  categories: PuzzleCategory[];
};

export type SolvedGroup = PuzzleCategory & {
  solvedAt: number;
};
