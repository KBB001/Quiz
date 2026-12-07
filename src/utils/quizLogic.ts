import type {
  ActiveQuestion,
  ActiveQuizSession,
  AnsweredItem,
  BlockBreakdownItem,
  BlockFilter,
  ComputedStats,
  CountChoice,
  CountOptionState,
  HistoryEntry,
  MistakeRecord,
  Question,
  QuizDeck,
  ReviewFilter,
  TimerMode,
} from '../types/quiz';

export const STORAGE_KEY = 'filosofiya_quiz_2026_history_v1';
export const MISTAKES_STORAGE_KEY = 'filosofiya_quiz_2026_mistakes_v1';
export const CUSTOM_DECKS_STORAGE_KEY = 'quiz_trainer_custom_decks_v1';
export const ACTIVE_DECK_STORAGE_KEY = 'quiz_trainer_active_deck_v1';
export const ACTIVE_SESSION_STORAGE_KEY = 'quiz_trainer_active_session_v1';
export const LEGACY_DECK_ID = 'filosofiya-2026';

export const TIMER_LABELS: Record<TimerMode, string> = {
  none: 'Таймерсіз (еркін)',
  q30: 'Әр сұраққа 30 сек',
  q45: 'Әр сұраққа 45 сек',
  t5: 'Жалпы 5 минут',
  t10: 'Жалпы 10 минут',
  t20: 'Жалпы 20 минут',
};

export const TIMER_SHORT_LABELS: Record<TimerMode, string> = {
  none: 'Таймерсіз',
  q30: '30 сек / сұрақ',
  q45: '45 сек / сұрақ',
  t5: 'Жалпы 5 мин',
  t10: 'Жалпы 10 мин',
  t20: 'Жалпы 20 мин',
};

export const BASE_COUNT_CHOICES: Exclude<CountChoice, 'all'>[] = ['10', '15', '20', '50'];

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function getQuestionsForBlock(questions: readonly Question[], block: BlockFilter): Question[] {
  if (block === 'all') return questions.slice();
  const blockNum = Number(block);
  return questions.filter((q) => q.block === blockNum);
}

export function getUniqueBlockIds(questions: readonly Question[]): number[] {
  const set = new Set<number>();
  for (const q of questions) {
    if (Number.isInteger(q.block) && q.block > 0) {
      set.add(q.block);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function isOpenEndedQuestion(q: Pick<Question, 'answers'>): boolean {
  return q.answers.length <= 1;
}

export function getBlockLabel(
  block: BlockFilter | number,
  blockNoun = 'блок',
  blockLabels?: Record<number, string>
): string {
  if (block === 'all') return `Барлық ${blockNoun} (аралас)`;
  const bNum = Number(block);
  if (blockLabels && blockLabels[bNum]) return blockLabels[bNum];
  return `${block}-${blockNoun}`;
}

export function getAvailableCountOptions(
  questions: readonly Question[],
  block: BlockFilter
): { totalInBlock: number; options: CountOptionState[] } {
  const totalInBlock = getQuestionsForBlock(questions, block).length;
  const options: CountOptionState[] = BASE_COUNT_CHOICES.map((val) => ({
    value: val,
    label: `${val} сұрақ`,
    disabled: Number(val) > totalInBlock,
  }));
  options.push({
    value: 'all',
    label: `Барлығы (${totalInBlock} сұрақ)`,
    disabled: totalInBlock === 0,
  });
  return { totalInBlock, options };
}

export function resolveValidCountChoice(
  questions: readonly Question[],
  block: BlockFilter,
  desired: CountChoice
): CountChoice {
  const { totalInBlock } = getAvailableCountOptions(questions, block);
  if (desired === 'all') return 'all';
  if (Number(desired) > totalInBlock) return 'all';
  return desired;
}

export function buildQuizPoolFromQuestions(
  questions: readonly Question[],
  rng: () => number = Math.random
): ActiveQuestion[] {
  return shuffleArray(questions, rng).map((q) => ({
    ...q,
    choices: shuffleArray(
      q.answers.map((text, idx) => ({
        text,
        correct: idx === 0,
      })),
      rng
    ),
  }));
}

export function buildQuizPool(
  questions: readonly Question[],
  block: BlockFilter,
  countChoice: CountChoice,
  rng: () => number = Math.random
): ActiveQuestion[] {
  const filtered = getQuestionsForBlock(questions, block);
  const count = countChoice === 'all' ? filtered.length : Math.min(Number(countChoice), filtered.length);

  return buildQuizPoolFromQuestions(shuffleArray(filtered, rng).slice(0, count), rng);
}

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function getTimerDurationSeconds(mode: TimerMode): number {
  switch (mode) {
    case 'q30':
      return 30;
    case 'q45':
      return 45;
    case 't5':
      return 5 * 60;
    case 't10':
      return 10 * 60;
    case 't20':
      return 20 * 60;
    case 'none':
    default:
      return 0;
  }
}

export function getTimerSeverity(secondsLeft: number, mode: TimerMode): 'normal' | 'warn' | 'danger' {
  if (mode === 'none') return 'normal';
  const warnThreshold = mode.startsWith('t') ? 60 : 20;
  const dangerThreshold = mode.startsWith('t') ? 20 : 10;
  if (secondsLeft <= dangerThreshold) return 'danger';
  if (secondsLeft <= warnThreshold) return 'warn';
  return 'normal';
}

export function computeBlockBreakdown(answers: readonly AnsweredItem[]): Record<string, BlockBreakdownItem> {
  const breakdown: Record<string, BlockBreakdownItem> = {};
  for (const item of answers) {
    const key = String(item.question.block);
    if (!breakdown[key]) {
      breakdown[key] = { total: 0, correct: 0 };
    }
    breakdown[key].total += 1;
    if (item.ok) {
      breakdown[key].correct += 1;
    }
  }
  return breakdown;
}

export function computeHistoryStats(history: readonly HistoryEntry[], blockIds: readonly number[] = [1, 2, 3]): ComputedStats {
  const rounds = history.length;
  const totalQuestions = history.reduce((acc, item) => acc + item.total, 0);
  const totalCorrect = history.reduce((acc, item) => acc + item.score, 0);
  const averagePercent = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const bestPercent = rounds > 0 ? Math.max(...history.map((item) => item.percent)) : 0;

  const blockMap: Record<number, { total: number; correct: number }> = {};
  for (const id of blockIds) {
    blockMap[id] = { total: 0, correct: 0 };
  }

  for (const entry of history) {
    if (!entry.blockBreakdown) continue;
    for (const [bKey, val] of Object.entries(entry.blockBreakdown)) {
      const id = Number(bKey);
      if (blockMap[id]) {
        blockMap[id].total += val.total || 0;
        blockMap[id].correct += val.correct || 0;
      }
    }
  }

  const perBlock = blockIds.map((block) => {
    const st = blockMap[block];
    return {
      block,
      total: st.total,
      correct: st.correct,
      percent: st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0,
    };
  });

  return {
    rounds,
    totalQuestions,
    totalCorrect,
    averagePercent,
    bestPercent,
    perBlock,
  };
}

export function filterReviewItems(items: readonly AnsweredItem[], filter: ReviewFilter): AnsweredItem[] {
  if (filter === 'wrong') return items.filter((item) => !item.ok);
  if (filter === 'correct') return items.filter((item) => item.ok);
  return items.slice();
}

export function getResultHeadline(percent: number, totalTimedOut: boolean): string {
  if (totalTimedOut) return 'Уақыт аяқталды!';
  if (percent >= 80) return 'Тамаша нәтиже!';
  if (percent >= 50) return 'Жақсы талпыныс!';
  return 'Тағы жаттығып көр!';
}

export function getQuestionKey(q: Pick<Question, 'block' | 'prompt'>): string {
  return `${q.block}::${q.prompt}`;
}

export function filterByDeck<T extends { deckId?: string }>(
  items: readonly T[],
  deckId: string
): T[] {
  return items.filter((item) => (item.deckId || LEGACY_DECK_ID) === deckId);
}

export function mergeMistakes(
  existing: readonly MistakeRecord[],
  answers: readonly AnsweredItem[],
  nowIso: string = new Date().toISOString(),
  deckId: string = LEGACY_DECK_ID
): MistakeRecord[] {
  const map = new Map<string, MistakeRecord>();
  for (const item of existing) {
    map.set(item.key, item);
  }

  for (const ans of answers) {
    const key = getQuestionKey(ans.question);
    if (ans.ok) {
      map.delete(key);
    } else {
      const prev = map.get(key);
      map.set(key, {
        key,
        deckId,
        block: ans.question.block,
        prompt: ans.question.prompt,
        wrongCount: (prev?.wrongCount ?? 0) + 1,
        lastWrongAt: nowIso,
        lastSelected: ans.selected,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.lastWrongAt !== a.lastWrongAt) {
      return b.lastWrongAt.localeCompare(a.lastWrongAt);
    }
    return b.wrongCount - a.wrongCount;
  });
}

export function getMistakeQuestions(
  mistakes: readonly MistakeRecord[],
  allQuestions: readonly Question[]
): Question[] {
  const byKey = new Map<string, Question>();
  for (const q of allQuestions) {
    byKey.set(getQuestionKey(q), q);
  }
  const result: Question[] = [];
  for (const m of mistakes) {
    const found = byKey.get(m.key);
    if (found) result.push(found);
  }
  return result;
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: readonly HistoryEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, 60)));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadMistakes(): MistakeRecord[] {
  try {
    const raw = window.localStorage.getItem(MISTAKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMistakes(records: readonly MistakeRecord[]): void {
  try {
    window.localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadCustomDecks(): QuizDeck[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_DECKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (d): d is QuizDeck =>
        Boolean(d && typeof d.id === 'string' && typeof d.title === 'string' && Array.isArray(d.questions) && d.questions.length > 0)
    );
  } catch {
    return [];
  }
}

export function saveCustomDecks(decks: readonly QuizDeck[]): void {
  try {
    window.localStorage.setItem(CUSTOM_DECKS_STORAGE_KEY, JSON.stringify(decks));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadActiveDeckId(): string {
  try {
    return window.localStorage.getItem(ACTIVE_DECK_STORAGE_KEY) || LEGACY_DECK_ID;
  } catch {
    return LEGACY_DECK_ID;
  }
}

export function saveActiveDeckId(id: string): void {
  try {
    window.localStorage.setItem(ACTIVE_DECK_STORAGE_KEY, id);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function parseSavedQuizSession(raw: string | null): ActiveQuizSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ActiveQuizSession> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.deckId !== 'string' || !parsed.deckId) return null;
    if (!Array.isArray(parsed.pool) || parsed.pool.length === 0) return null;
    if (!Array.isArray(parsed.answers)) return null;
    if (typeof parsed.currentIndex !== 'number' || !Number.isInteger(parsed.currentIndex)) return null;
    if (parsed.currentIndex < 0 || parsed.currentIndex >= parsed.pool.length) return null;
    if (typeof parsed.score !== 'number' || parsed.score < 0) return null;
    if (typeof parsed.timerMode !== 'string') return null;

    const firstQ = parsed.pool[0];
    if (!firstQ || typeof firstQ.prompt !== 'string' || !Array.isArray(firstQ.choices)) return null;

    return {
      deckId: parsed.deckId,
      block: typeof parsed.block === 'string' ? parsed.block : 'all',
      timerMode: parsed.timerMode as TimerMode,
      sessionMode: parsed.sessionMode === 'mistakes' ? 'mistakes' : 'normal',
      pool: parsed.pool,
      currentIndex: parsed.currentIndex,
      score: parsed.score,
      answers: parsed.answers,
      locked: Boolean(parsed.locked),
      selectedChoiceIndex:
        typeof parsed.selectedChoiceIndex === 'number' ? parsed.selectedChoiceIndex : null,
      currentTimedOut: Boolean(parsed.currentTimedOut),
      secondsLeft:
        typeof parsed.secondsLeft === 'number' && Number.isFinite(parsed.secondsLeft)
          ? Math.max(0, Math.floor(parsed.secondsLeft))
          : 0,
      elapsedSecBeforeSave:
        typeof parsed.elapsedSecBeforeSave === 'number' && Number.isFinite(parsed.elapsedSecBeforeSave)
          ? Math.max(0, Math.floor(parsed.elapsedSecBeforeSave))
          : 0,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function loadActiveQuizSession(): ActiveQuizSession | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    return parseSavedQuizSession(raw);
  } catch {
    return null;
  }
}

export function saveActiveQuizSession(session: ActiveQuizSession): void {
  try {
    window.localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearActiveQuizSession(): void {
  try {
    window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}


