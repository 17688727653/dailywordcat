import { generateText, Output, type LanguageModel } from "ai";
import { z } from "zod/v4";
import type { Puzzle, PuzzleCategory } from "./types";

const categorySchema = z.object({
  title: z.string().min(2).max(42),
  words: z.array(z.string().min(2).max(18)).length(4)
});

const generatedPuzzleSchema = z.object({
  date: z.string(),
  words: z.array(z.string().min(2).max(18)).length(16),
  categories: z.array(categorySchema).length(4)
});

type GeneratedPuzzle = z.infer<typeof generatedPuzzleSchema>;

function normalizeWord(word: string) {
  return word.trim().toUpperCase().replace(/\s+/g, " ");
}

function uniqueWords(words: string[]) {
  return Array.from(new Set(words.map(normalizeWord)));
}

function normalizeCategory(category: PuzzleCategory): PuzzleCategory {
  return {
    title: category.title.trim(),
    words: category.words.map(normalizeWord)
  };
}

function validateGeneratedPuzzle(generated: GeneratedPuzzle, date: string): Puzzle {
  const categories = generated.categories.map(normalizeCategory);
  const categoryWords = categories.flatMap((category) => category.words);
  const wordList = uniqueWords(generated.words);
  const categoryWordList = uniqueWords(categoryWords);

  if (wordList.length !== 16 || categoryWordList.length !== 16) {
    throw new Error("Generated puzzle must contain exactly 16 unique words");
  }

  const allWordsAreCategorized = wordList.every((word) => categoryWordList.includes(word));

  if (!allWordsAreCategorized) {
    throw new Error("Generated word list must match category words");
  }

  return {
    date,
    words: wordList,
    categories
  };
}

export async function generatePuzzleForDate(date: string): Promise<Puzzle> {
  const model = (process.env.OPENAI_MODEL || "openai/gpt-5") as LanguageModel;

  const result = await generateText({
    model,
    output: Output.object({
      schema: generatedPuzzleSchema,
      name: "daily_word_category_puzzle",
      description: "A daily 16-word puzzle with four hidden categories."
    }),
    system:
      "You create fair, elegant English word-category puzzles. Make exactly four categories with exactly four words each. Avoid proper nouns, obscure trivia, duplicates, and categories that overlap.",
    prompt: [
      `Create one daily word-category puzzle for ${date}.`,
      "The output must contain:",
      "- date: the same ISO date",
      "- words: exactly 16 unique short English words, shuffled",
      "- categories: exactly 4 category objects, each with title and the 4 matching words",
      "Keep category titles concise and do not reveal the common link in the word list."
    ].join("\n"),
    maxOutputTokens: 1400
  });

  return validateGeneratedPuzzle(result.output, date);
}
