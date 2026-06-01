import type { Puzzle } from "./types";

export const samplePuzzle: Puzzle = {
  date: "2026-06-01",
  words: [
    "LATTE",
    "MOCHA",
    "ESPRESSO",
    "CORTADO",
    "SHIFT",
    "SPACE",
    "ENTER",
    "TAB",
    "HEART",
    "CLUB",
    "SPADE",
    "DIAMOND",
    "RAIN",
    "SNOW",
    "HAIL",
    "SLEET"
  ],
  categories: [
    {
      title: "Coffee drinks",
      words: ["LATTE", "MOCHA", "ESPRESSO", "CORTADO"]
    },
    {
      title: "Keyboard keys",
      words: ["SHIFT", "SPACE", "ENTER", "TAB"]
    },
    {
      title: "Card suits",
      words: ["HEART", "CLUB", "SPADE", "DIAMOND"]
    },
    {
      title: "Precipitation",
      words: ["RAIN", "SNOW", "HAIL", "SLEET"]
    }
  ]
};
