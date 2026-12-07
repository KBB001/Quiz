export type BlockFilter = string;

export type CountChoice = '10' | '15' | '20' | '50' | 'all';

export type TimerMode = 'none' | 'q30' | 'q45' | 't5' | 't10' | 't20';

export type ReviewFilter = 'all' | 'wrong' | 'correct';

export type AppView = 'setup' | 'quiz' | 'end' | 'stats' | 'study';

export type QuizSessionMode = 'normal' | 'mistakes';

export interface Question {
  block: number;
  prompt: string;
  answers: string[];
  isCode?: boolean;
  sourceId?: number;
}

export interface QuizDeck {
  id: string;
  title: string;
  shortTitle: string;
  mark: string;
  blockNoun: string;
  questions: Question[];
  blockLabels?: Record<number, string>;
  isCustom?: boolean;
}

export interface ShuffledChoice {
  text: string;
  correct: boolean;
}

export interface ActiveQuestion extends Question {
  choices: ShuffledChoice[];
}

export interface AnsweredItem {
  question: ActiveQuestion;
  selected: string | null;
  timedOut: boolean;
  ok: boolean;
}

export interface MistakeRecord {
  key: string;
  deckId?: string;
  block: number;
  prompt: string;
  wrongCount: number;
  lastWrongAt: string;
  lastSelected: string | null;
}

export interface BlockBreakdownItem {
  total: number;
  correct: number;
}

export interface HistoryEntry {
  id: number;
  deckId?: string;
  date: string;
  block: BlockFilter;
  score: number;
  total: number;
  percent: number;
  elapsedSec: number;
  timerMode: TimerMode;
  sessionMode?: QuizSessionMode;
  blockBreakdown: Record<string, BlockBreakdownItem>;
}

export interface BlockStatSummary {
  block: number;
  total: number;
  correct: number;
  percent: number;
}

export interface ComputedStats {
  rounds: number;
  totalQuestions: number;
  totalCorrect: number;
  averagePercent: number;
  bestPercent: number;
  perBlock: BlockStatSummary[];
}

export interface CountOptionState {
  value: CountChoice;
  label: string;
  disabled: boolean;
}

export interface ActiveQuizSession {
  deckId: string;
  block: BlockFilter;
  timerMode: TimerMode;
  sessionMode: QuizSessionMode;
  pool: ActiveQuestion[];
  currentIndex: number;
  score: number;
  answers: AnsweredItem[];
  locked: boolean;
  selectedChoiceIndex: number | null;
  currentTimedOut: boolean;
  secondsLeft: number;
  elapsedSecBeforeSave: number;
  savedAt: string;
}

