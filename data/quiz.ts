// data/quiz.ts

import { radicalQuestions } from "./radicals";
import { kidsCharacterQuestions } from "./kidsCharacters";
import { highYieldRadicalQuestions } from "./highYieldRadicals";
import { highFrequencyWordQuestions } from "./highFrequencyWords";

export type QuizCategory =
  | "radicals"
  | "kids-characters"
  | "high-yield-radicals"
  | "high-frequency-words";

export interface QuizItem {
  id: string;
  category: QuizCategory;
  prompt: string;        // e.g. "口", "我", "朋友"
  correctAnswer: string; // e.g. "mouth; speech", "I; me", "friend; companion"
  semanticGroup?: string; // optional: e.g. "water", "person", "emotion"
}

export function getQuestionsForCategory(category: QuizCategory): QuizItem[] {
  switch (category) {
    case "kids-characters":
      return kidsCharacterQuestions;
    case "high-yield-radicals":
      return highYieldRadicalQuestions;
    case "high-frequency-words":
      return highFrequencyWordQuestions;
    case "radicals":
    default:
      return radicalQuestions;
  }
}
