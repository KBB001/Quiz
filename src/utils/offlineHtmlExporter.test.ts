import test from 'node:test';
import assert from 'node:assert/strict';
import { MADENIETTANU_QUESTIONS } from '../data/madeniettanuQuestions';
import { QUESTIONS } from '../data/questions';
import { buildStandaloneOfflineHtml } from './offlineHtmlExporter';
import { parseQuizFileContent } from './quizImporter';

test('standalone offline HTML contains all 397 questions with zero external dependencies', () => {
  const html = buildStandaloneOfflineHtml(QUESTIONS);
  assert.ok(html.startsWith('<!doctype html>'));
  assert.equal(html.includes('<script src='), false);
  assert.equal(html.includes('<link rel="stylesheet" href='), false);
  assert.equal(html.includes('<variant>'), false);
  assert.ok(html.includes('Философия Quiz 2026 — Оқу тренажері'));
  assert.ok(html.includes('397'));
  assert.ok(html.includes('Қателермен жұмыс'));
  assert.ok(html.includes('Қателерді қайта тапсыру'));
  assert.ok(html.includes('filosofiya_quiz_2026_mistakes_v1'));
  assert.ok(html.includes('resume-session-banner'));
  assert.ok(html.includes('Жалғастыру'));
  assert.ok(html.includes('Жаңадан бастау'));
  assert.ok(html.includes('quiz_trainer_filosofiya-2026_active_session_v1'));
});

test('standalone offline HTML builds cleanly for Madeniettanu (225 questions, 15 tests) and round-trips through importer', () => {
  const html = buildStandaloneOfflineHtml(MADENIETTANU_QUESTIONS, {
    id: 'madeniettanu',
    title: 'Мәдениеттану Quiz',
    shortTitle: 'Мәдениеттану',
    mark: 'Φ',
    blockNoun: 'тест',
  });
  assert.ok(html.includes('Мәдениеттану Quiz — Оқу тренажері'));
  assert.ok(html.includes('15-тест · 15 сұрақ'));
  assert.ok(html.includes('quiz_trainer_madeniettanu_mistakes_v1'));

  const reimported = parseQuizFileContent(html, 'madeniettanu-quiz.html');
  assert.equal(reimported.title, 'Мәдениеттану Quiz');
  assert.equal(reimported.mark, 'Φ');
  assert.equal(reimported.blockNoun, 'тест');
  assert.equal(reimported.questions.length, 225);
});
