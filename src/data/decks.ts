import type { QuizDeck } from '../types/quiz';
import { ALEUMETTANU_QUESTIONS } from './aleumettanuQuestions';
import { DB_2026_QUESTIONS } from './db2026Questions';
import { MADENIETTANU_QUESTIONS } from './madeniettanuQuestions';
import { QUESTIONS } from './questions';
import { SAYASATTANU_QUESTIONS } from './sayasattanuQuestions';

export const DEFAULT_DECK_ID = 'filosofiya-2026';

export const BUILT_IN_DECKS: QuizDeck[] = [
  {
    id: DEFAULT_DECK_ID,
    title: 'Философия Quiz 2026',
    shortTitle: 'Философия 2026',
    mark: 'Ψ',
    blockNoun: 'блок',
    questions: QUESTIONS,
    isCustom: false,
  },
  {
    id: 'madeniettanu',
    title: 'Мәдениеттану Quiz',
    shortTitle: 'Мәдениеттану',
    mark: 'Φ',
    blockNoun: 'тест',
    questions: MADENIETTANU_QUESTIONS,
    isCustom: false,
  },
  {
    id: 'aleumettanu',
    title: 'Әлеуметтану Quiz',
    shortTitle: 'Әлеуметтану',
    mark: 'Ә',
    blockNoun: 'блок',
    questions: ALEUMETTANU_QUESTIONS,
    isCustom: false,
  },
  {
    id: 'sayasattanu',
    title: 'Саясаттану Quiz',
    shortTitle: 'Саясаттану',
    mark: 'С',
    blockNoun: 'блок',
    questions: SAYASATTANU_QUESTIONS,
    isCustom: false,
  },
  {
    id: 'derekt-bazasy-2026',
    title: 'Деректер базасы 2026',
    shortTitle: 'Деректер базасы',
    mark: 'DB',
    blockNoun: 'блок',
    blockLabels: {
      1: '1-блок · Теория негіздері',
      2: '2-блок · Салыстыру және талдау',
      3: '3-блок · Практикалық SQL',
    },
    questions: DB_2026_QUESTIONS,
    isCustom: false,
  },
];
