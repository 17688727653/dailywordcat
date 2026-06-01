"use client";

import { useMemo, useState } from "react";
import { formatPuzzleDay } from "@/lib/dates";
import type { Puzzle, PuzzleCategory, SolvedGroup } from "@/lib/types";

type DailySortGameProps = {
  puzzle: Puzzle;
};

const palette = ["green", "blue", "gold", "rose"] as const;

function normalizeWord(word: string) {
  return word.trim().toUpperCase();
}

function sameWordSet(a: string[], b: string[]) {
  if (a.length !== b.length) {
    return false;
  }

  const left = a.map(normalizeWord).sort();
  const right = b.map(normalizeWord).sort();

  return left.every((word, index) => word === right[index]);
}

function getPuzzleNumber(date: string) {
  const epoch = Date.UTC(2026, 0, 1);
  const current = Date.parse(`${date}T00:00:00Z`);

  if (Number.isNaN(current)) {
    return 1;
  }

  return Math.max(1, Math.floor((current - epoch) / 86_400_000) + 1);
}

function shuffleWords(words: string[]) {
  return words
    .map((word) => ({ word, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ word }) => word);
}

export function DailySortGame({ puzzle }: DailySortGameProps) {
  const [wordOrder, setWordOrder] = useState(() => puzzle.words);
  const [selected, setSelected] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState<SolvedGroup[]>([]);
  const [message, setMessage] = useState("Pick four words that belong together.");

  const solvedWords = useMemo(
    () => new Set(solved.flatMap((group) => group.words.map(normalizeWord))),
    [solved]
  );

  const remainingWords = wordOrder.filter((word) => !solvedWords.has(normalizeWord(word)));
  const unsolvedCategories = puzzle.categories.filter(
    (category) => !solved.some((group) => sameWordSet(group.words, category.words))
  );
  const solvedCount = solved.length;
  const isComplete = solvedCount === puzzle.categories.length;
  const mistakesLeft = Math.max(0, 4 - mistakes);

  function toggleWord(word: string) {
    if (isComplete || solvedWords.has(normalizeWord(word))) {
      return;
    }

    setSelected((current) => {
      if (current.includes(word)) {
        return current.filter((item) => item !== word);
      }

      if (current.length === 4) {
        return current;
      }

      return [...current, word];
    });
  }

  function clearSelection() {
    setSelected([]);
    setMessage("Pick four words that belong together.");
  }

  function shuffleBoard() {
    setSelected([]);
    setWordOrder((current) => shuffleWords(current));
    setMessage("Board shuffled.");
  }

  function checkGroup() {
    if (selected.length !== 4) {
      setMessage("Select exactly four words.");
      return;
    }

    const match = unsolvedCategories.find((category) => sameWordSet(selected, category.words));

    if (!match) {
      setMistakes((current) => current + 1);
      setMessage("Not quite. Keep looking for the hidden link.");
      return;
    }

    setSolved((current) => [...current, { ...match, solvedAt: Date.now() }]);
    setSelected([]);
    setMessage(match.title);
  }

  return (
    <main className="page-shell">
      <header className="site-topbar">
        <div className="brand-block">
          <h1>Categories</h1>
          <span>Sort 16 words into 4 groups of 4.</span>
        </div>
        <nav aria-label="Puzzle actions">
          <button type="button">How to play</button>
          <button type="button">Archive</button>
          <button type="button">Stats</button>
        </nav>
      </header>

      <section className="game-surface" aria-label="Categories puzzle">
        <div className="web-nav">
          <div>
            <p className="eyebrow">Daily category puzzle</p>
            <h2>Categories</h2>
          </div>
          <div className="web-links">
            <span>Puzzle #{getPuzzleNumber(puzzle.date)}</span>
            <span>{isComplete ? "Complete" : `${4 - solvedCount} groups left`}</span>
          </div>
        </div>

        <div className="game-meta" aria-label="Puzzle status">
          <div className="metric">
            <span>Date</span>
            <strong>{formatPuzzleDay(puzzle.date)}</strong>
          </div>
          <div className="metric">
            <span>Mistakes</span>
            <strong>{mistakesLeft} left</strong>
          </div>
          <div className="metric">
            <span>Streak</span>
            <strong>{solvedCount === 4 ? "15 days" : "14 days"}</strong>
          </div>
        </div>

        <div className="game-layout">
          <section className="groups" aria-label="Solved and hidden groups">
            {solved.map((group, index) => (
              <div className={`group ${palette[index % palette.length]}`} key={group.title}>
                <strong>{group.title}</strong>
                <span>{group.words.join(" · ")}</span>
              </div>
            ))}

            {Array.from({ length: Math.max(0, 4 - solved.length) }).map((_, index) => (
              <div className={`group ${palette[(index + solved.length) % palette.length]} hidden`} key={index}>
                <strong>{index === 0 && selected.length === 4 ? "Guess ready" : "Hidden group"}</strong>
                <span>{index === 0 && selected.length ? selected.join(" · ") : "Four related words"}</span>
              </div>
            ))}
          </section>

          <section className="board-panel" aria-label="Word board">
            <div className="board">
              {remainingWords.map((word, index) => {
                const isSelected = selected.includes(word);
                const tileClassName = ["tile", isSelected ? "selected" : "", index >= 8 ? "dark" : ""]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    className={tileClassName}
                    key={word}
                    onClick={() => toggleWord(word)}
                    type="button"
                    aria-pressed={isSelected}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="actions">
          <button className="action" type="button" onClick={selected.length ? clearSelection : shuffleBoard}>
            {selected.length ? "Clear" : "Shuffle"}
          </button>
          <button className="action primary" type="button" onClick={checkGroup}>
            Submit
          </button>
        </div>

        <p className="status-line" role="status">
          {isComplete ? "Board complete. Come back tomorrow at 6 AM." : message}
        </p>
      </section>
    </main>
  );
}
