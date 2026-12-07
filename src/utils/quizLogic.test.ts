import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../data/questions';
import {
  buildQuizPool,
  buildQuizPoolFromQuestions,
  clearActiveQuizSession,
  computeBlockBreakdown,
  computeHistoryStats,
  filterByDeck,
  filterReviewItems,
  formatTime,
  getAvailableCountOptions,
  getBlockLabel,
  getMistakeQuestions,
  getQuestionKey,
  getQuestionsForBlock,
  getResultHeadline,
  getTimerDurationSeconds,
  getTimerSeverity,
  getUniqueBlockIds,
  loadActiveQuizSession,
  mergeMistakes,
  parseSavedQuizSession,
  resolveValidCountChoice,
  saveActiveQuizSession,
} from './quizLogic';
import type { ActiveQuizSession, AnsweredItem, HistoryEntry } from '../types/quiz';

test('question bank preserves all 397 questions across 3 blocks without tag artifacts', () => {
  assert.equal(QUESTIONS.length, 397);
  assert.equal(getQuestionsForBlock(QUESTIONS, '1').length, 130);
  assert.equal(getQuestionsForBlock(QUESTIONS, '2').length, 133);
  assert.equal(getQuestionsForBlock(QUESTIONS, '3').length, 134);

  for (const q of QUESTIONS) {
    assert.ok(q.prompt.trim().length > 0);
    assert.ok(q.answers.length >= 4);
    assert.equal(q.prompt.includes('<variant>'), false, `Prompt contains <variant>: ${q.prompt}`);
    for (const ans of q.answers) {
      assert.equal(ans.includes('<variant>'), false, `Answer contains <variant>: ${ans}`);
      assert.ok(ans.trim().length > 0);
    }
  }
});

test('count options disable values greater than selected block total', () => {
  const sampleSmall = QUESTIONS.slice(0, 18); // 18 questions in block 1
  const { totalInBlock, options } = getAvailableCountOptions(sampleSmall, '1');
  assert.equal(totalInBlock, 18);
  assert.equal(options.find((o) => o.value === '10')?.disabled, false);
  assert.equal(options.find((o) => o.value === '15')?.disabled, false);
  assert.equal(options.find((o) => o.value === '20')?.disabled, true);
  assert.equal(options.find((o) => o.value === '50')?.disabled, true);
  assert.equal(options.find((o) => o.value === 'all')?.disabled, false);
  assert.equal(resolveValidCountChoice(sampleSmall, '1', '20'), 'all');
  assert.equal(resolveValidCountChoice(sampleSmall, '1', '15'), '15');
});

test('buildQuizPool selects exact count and marks only answers[0] as correct', () => {
  const pool = buildQuizPool(QUESTIONS, '2', '15', () => 0.42);
  assert.equal(pool.length, 15);
  for (const item of pool) {
    assert.equal(item.block, 2);
    const correctChoices = item.choices.filter((c) => c.correct);
    assert.equal(correctChoices.length, 1);
    assert.equal(correctChoices[0].text, item.answers[0]);
  }
});

test('formatTime and timer severity behave accurately', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(65), '01:05');
  assert.equal(formatTime(1200), '20:00');

  assert.equal(getTimerDurationSeconds('none'), 0);
  assert.equal(getTimerDurationSeconds('q30'), 30);
  assert.equal(getTimerDurationSeconds('q45'), 45);
  assert.equal(getTimerDurationSeconds('t5'), 300);

  assert.equal(getTimerSeverity(25, 'q30'), 'normal');
  assert.equal(getTimerSeverity(15, 'q30'), 'warn');
  assert.equal(getTimerSeverity(10, 'q30'), 'danger');
  assert.equal(getTimerSeverity(50, 't5'), 'warn');
  assert.equal(getTimerSeverity(15, 't5'), 'danger');
});

test('computeHistoryStats and filterReviewItems aggregate results accurately', () => {
  const samplePool = buildQuizPool(QUESTIONS, '1', '10', () => 0.1);
  const answered: AnsweredItem[] = samplePool.map((q, idx) => ({
    question: q,
    selected: idx < 7 ? q.answers[0] : q.answers[1],
    timedOut: false,
    ok: idx < 7,
  }));

  assert.equal(filterReviewItems(answered, 'all').length, 10);
  assert.equal(filterReviewItems(answered, 'correct').length, 7);
  assert.equal(filterReviewItems(answered, 'wrong').length, 3);

  const breakdown = computeBlockBreakdown(answered);
  const history: HistoryEntry[] = [
    {
      id: 1,
      date: '2026-12-04T08:00:00.000Z',
      block: '1',
      score: 7,
      total: 10,
      percent: 70,
      elapsedSec: 45,
      timerMode: 'q30',
      blockBreakdown: breakdown,
    },
    {
      id: 2,
      date: '2026-12-04T09:00:00.000Z',
      block: '2',
      score: 9,
      total: 10,
      percent: 90,
      elapsedSec: 35,
      timerMode: 'none',
      blockBreakdown: { '2': { total: 10, correct: 9 } },
    },
  ];

  const stats = computeHistoryStats(history);
  assert.equal(stats.rounds, 2);
  assert.equal(stats.totalQuestions, 20);
  assert.equal(stats.totalCorrect, 16);
  assert.equal(stats.averagePercent, 80);
  assert.equal(stats.bestPercent, 90);
  assert.equal(stats.perBlock[1].percent, 90);

  assert.equal(getResultHeadline(85, false), 'Тамаша нәтиже!');
  assert.equal(getResultHeadline(55, false), 'Жақсы талпыныс!');
  assert.equal(getResultHeadline(20, false), 'Тағы жаттығып көр!');
  assert.equal(getResultHeadline(90, true), 'Уақыт аяқталды!');
});

test('mergeMistakes adds wrong answers, increments wrongCount, and clears mastered questions', () => {
  const pool = buildQuizPoolFromQuestions(QUESTIONS.slice(0, 3), () => 0.25);
  const round1: AnsweredItem[] = [
    { question: pool[0], selected: pool[0].answers[1], timedOut: false, ok: false },
    { question: pool[1], selected: null, timedOut: true, ok: false },
    { question: pool[2], selected: pool[2].answers[0], timedOut: false, ok: true },
  ];

  const after1 = mergeMistakes([], round1, '2026-12-06T04:00:00.000Z');
  assert.equal(after1.length, 2);
  assert.equal(after1[0].wrongCount, 1);

  const mistakeQuestions = getMistakeQuestions(after1, QUESTIONS);
  assert.equal(mistakeQuestions.length, 2);

  // Round 2: master pool[0], miss pool[1] again
  const round2: AnsweredItem[] = [
    { question: pool[0], selected: pool[0].answers[0], timedOut: false, ok: true },
    { question: pool[1], selected: pool[1].answers[2], timedOut: false, ok: false },
  ];
  const after2 = mergeMistakes(after1, round2, '2026-12-06T04:10:00.000Z');
  assert.equal(after2.length, 1);
  assert.equal(after2[0].key, getQuestionKey(pool[1]));
  assert.equal(after2[0].wrongCount, 2);
});

test('getUniqueBlockIds, getBlockLabel, and filterByDeck isolate decks cleanly', () => {
  const blocks = getUniqueBlockIds(QUESTIONS);
  assert.deepEqual(blocks, [1, 2, 3]);
  assert.equal(getBlockLabel('all', 'тест'), 'Барлық тест (аралас)');
  assert.equal(getBlockLabel(4, 'тест'), '4-тест');

  const entries: HistoryEntry[] = [
    {
      id: 1,
      date: '2026-12-06T00:00:00.000Z',
      block: '1',
      score: 8,
      total: 10,
      percent: 80,
      elapsedSec: 30,
      timerMode: 'none',
      blockBreakdown: {},
    },
    {
      id: 2,
      deckId: 'madeniettanu',
      date: '2026-12-06T01:00:00.000Z',
      block: '2',
      score: 9,
      total: 10,
      percent: 90,
      elapsedSec: 25,
      timerMode: 'q30',
      blockBreakdown: {},
    },
  ];
  assert.equal(filterByDeck(entries, 'filosofiya-2026').length, 1);
  assert.equal(filterByDeck(entries, 'madeniettanu').length, 1);
});

test('parseSavedQuizSession validates active quiz drafts and rejects corrupt payloads safely', () => {
  const pool = buildQuizPool(QUESTIONS, '1', '10', () => 0.33);
  const valid: ActiveQuizSession = {
    deckId: 'filosofiya-2026',
    block: '1',
    timerMode: 'q30',
    sessionMode: 'normal',
    pool,
    currentIndex: 3,
    score: 2,
    answers: [
      { question: pool[0], selected: pool[0].answers[0], timedOut: false, ok: true },
      { question: pool[1], selected: pool[1].answers[1], timedOut: false, ok: false },
      { question: pool[2], selected: pool[2].answers[0], timedOut: false, ok: true },
    ],
    locked: true,
    selectedChoiceIndex: 0,
    currentTimedOut: false,
    secondsLeft: 19,
    elapsedSecBeforeSave: 42,
    savedAt: '2026-12-06T20:00:00.000Z',
  };

  const parsed = parseSavedQuizSession(JSON.stringify(valid));
  assert.ok(parsed);
  assert.equal(parsed.deckId, 'filosofiya-2026');
  assert.equal(parsed.currentIndex, 3);
  assert.equal(parsed.score, 2);
  assert.equal(parsed.answers.length, 3);
  assert.equal(parsed.locked, true);
  assert.equal(parsed.secondsLeft, 19);
  assert.equal(parsed.pool[0].choices.length, pool[0].choices.length);

  assert.equal(parseSavedQuizSession(null), null);
  assert.equal(parseSavedQuizSession('{bad-json'), null);
  assert.equal(parseSavedQuizSession(JSON.stringify({ ...valid, currentIndex: 99 })), null);
  assert.equal(parseSavedQuizSession(JSON.stringify({ ...valid, pool: [] })), null);

  // Storage helpers must never throw even when window/localStorage is unavailable
  assert.doesNotThrow(() => saveActiveQuizSession(valid));
  assert.equal(loadActiveQuizSession(), null);
  assert.doesNotThrow(() => clearActiveQuizSession());
});

