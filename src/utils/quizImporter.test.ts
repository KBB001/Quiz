import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseQuizFileContent } from './quizImporter';

test('parseQuizFileContent imports attached Madeniettanu HTML file cleanly', () => {
  const filePath = path.resolve(process.cwd(), 'public/assets/aistudio/Madeniettanu_Quiz_61952b0a.html');
  const html = fs.readFileSync(filePath, 'utf8');
  const deck = parseQuizFileContent(html, 'Madeniettanu_Quiz_61952b0a.html');

  assert.equal(deck.title, 'Мәдениеттану Quiz');
  assert.equal(deck.mark, 'Φ');
  assert.equal(deck.blockNoun, 'тест');
  assert.equal(deck.questions.length, 225);
  assert.equal(deck.questions[0].block, 1);
  assert.equal(deck.questions[224].block, 15);
  assert.equal(deck.isCustom, true);
});

test('parseQuizFileContent imports JSON and <question>/<variant> formats', () => {
  const jsonDeck = parseQuizFileContent(
    JSON.stringify({
      title: 'Тарих Quiz',
      questions: [
        { block: 1, prompt: 'Қазақ хандығы қашан құрылды?', answers: ['1465 ж.', '1500 ж.', '1723 ж.'] },
      ],
    }),
    'tarih.json'
  );
  assert.equal(jsonDeck.title, 'Тарих Quiz');
  assert.equal(jsonDeck.questions.length, 1);
  assert.equal(jsonDeck.questions[0].answers[0], '1465 ж.');

  const tagDeck = parseQuizFileContent(
    '<question>Ежелгі қала?\n<variant>Отырар\n<variant>Париж\n<variant>Лондон\n',
    'custom-history.txt'
  );
  assert.equal(tagDeck.questions.length, 1);
  assert.equal(tagDeck.questions[0].prompt, 'Ежелгі қала?');
  assert.equal(tagDeck.questions[0].answers[0], 'Отырар');
});

test('parseQuizFileContent imports loose JS object literals, flat options, escaped tags, and answer-key TXT', () => {
  // Loose JS object literal inside <script> with different variable name & correctIndex
  const looseHtml = `<!doctype html><html><head><title>Құқық негіздері</title></head><body><script>
    let quizBank = [
      { test: 2, question: 'Негізгі заң қайсы?', options: ['Кодекс', 'Конституция', 'Жарлық'], correct: 1, },
      { test: 2, text: 'Мемлекет белгісі?', a: 'Егемендік', b: 'Сауда', c: 'Климат', answer: 'a' }
    ];
  </script></body></html>`;
  const looseDeck = parseQuizFileContent(looseHtml, 'qukyq.html');
  assert.equal(looseDeck.title, 'Құқық негіздері');
  assert.equal(looseDeck.questions.length, 2);
  assert.equal(looseDeck.questions[0].block, 2);
  assert.equal(looseDeck.questions[0].answers[0], 'Конституция');
  assert.equal(looseDeck.questions[1].answers[0], 'Егемендік');

  // HTML-escaped <question>/<variant> exported from Word/browser
  const escapedHtml = `<html><body><p>&lt;question&gt;Абайдың туған жылы?</p><p>&lt;variant&gt;1845</p><p>&lt;variant&gt;1850</p></body></html>`;
  const escapedDeck = parseQuizFileContent(escapedHtml, 'abai.html');
  assert.equal(escapedDeck.questions.length, 1);
  assert.equal(escapedDeck.questions[0].answers[0], '1845');

  // Numbered TXT with A) B) C) and Жауабы: B
  const txtDeck = parseQuizFileContent(
    '1. Қазақстан астанасы?\nA) Алматы\nB) Астана\nC) Шымкент\nЖауабы: B\n',
    'geo.txt'
  );
  assert.equal(txtDeck.questions.length, 1);
  assert.equal(txtDeck.questions[0].answers[0], 'Астана');

  // Numeric-key block object map inside <script> with escaped single quote and numbered 1)/2) TXT
  const blockMapHtml = `<html><head><title>Биология Quiz</title></head><body><script>
    window.DATA = {
      1: [{ prompt: "Жасуша \\'орталығы\\'?", answers: ["Ядро", "Мембрана"], }],
      2: [{ prompt: "Фотосинтез қайда өтеді?", answers: ["Хлоропласт", "Митохондрия"] }]
    };
  </script></body></html>`;
  const blockMapDeck = parseQuizFileContent(blockMapHtml, 'bio.html');
  assert.equal(blockMapDeck.questions.length, 2);
  assert.equal(blockMapDeck.questions[0].block, 1);
  assert.equal(blockMapDeck.questions[1].block, 2);
  assert.equal(blockMapDeck.questions[0].prompt, "Жасуша 'орталығы'?");

  const numberedOptTxt = parseQuizFileContent(
    '1. Қай ғаламшар қызыл?\n1) *Марс\n2) Жер\n3) Шолпан\n',
    'astro.txt'
  );
  assert.equal(numberedOptTxt.questions.length, 1);
  assert.equal(numberedOptTxt.questions[0].answers[0], 'Марс');
});

test('parseQuizFileContent imports all three attached HTML files (Aleumettanu, Sayasattanu, DB 2026)', () => {
  const aleu = parseQuizFileContent(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/_____________________________200________97d01208.html'),
      'utf8'
    ),
    'aleumettanu.html'
  );
  assert.equal(aleu.title, 'Әлеуметтану');
  assert.equal(aleu.questions.length, 200);
  assert.equal(aleu.questions[0].answers.length, 5);

  const sayasat = parseQuizFileContent(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/____________________________200________38b430e4.html'),
      'utf8'
    ),
    'sayasattanu.html'
  );
  assert.equal(sayasat.title, 'Саясаттану');
  assert.equal(sayasat.questions.length, 200);
  assert.equal(sayasat.questions[0].answers.length, 5);

  const db = parseQuizFileContent(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/2026_90_a6d3ced7.html'), 'utf8'),
    'db2026.html'
  );
  assert.equal(db.title, 'Деректер базасы 2026');
  assert.equal(db.questions.length, 90);
  assert.equal(db.questions[0].answers.length, 1);
  assert.equal(db.questions[60].block, 3);
  assert.equal(db.questions[60].isCode, true);
});

test('parseQuizFileContent rejects invalid empty files', () => {
  assert.throws(() => parseQuizFileContent('<html><body>hello</body></html>', 'bad.html'));
});
