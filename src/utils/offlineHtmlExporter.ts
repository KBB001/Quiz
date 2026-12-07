import type { Question, QuizDeck } from '../types/quiz';

export interface OfflineExportOptions {
  id?: string;
  title?: string;
  shortTitle?: string;
  mark?: string;
  blockNoun?: string;
  blockLabels?: Record<number, string>;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeScriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/<\//g, '<\\/');
}

export function buildStandaloneOfflineHtml(
  questions: readonly Question[],
  options?: OfflineExportOptions
): string {
  const deckId = options?.id || 'filosofiya-2026';
  const title = options?.title || 'Философия Quiz 2026';
  const shortTitle = options?.shortTitle || title;
  const mark = options?.mark || 'Ψ';
  const blockNoun = options?.blockNoun || 'блок';
  const blockUnitPlural = blockNoun === 'тест' ? 'тесті' : 'блогы';

  const blockIds = Array.from(new Set(questions.map((q) => q.block))).sort((a, b) => a - b);
  const blockCountMap = new Map<number, number>();
  for (const q of questions) {
    blockCountMap.set(q.block, (blockCountMap.get(q.block) ?? 0) + 1);
  }

  const blockLabels = options?.blockLabels || {};
  const blockOptionsHtml = blockIds
    .map(
      (b) =>
        `<option value="${b}">${escapeHtml(blockLabels[b] || `${b}-${blockNoun}`)} · ${blockCountMap.get(b) ?? 0} сұрақ</option>`
    )
    .join('\n              ');

  const historyKey =
    deckId === 'filosofiya-2026'
      ? 'filosofiya_quiz_2026_history_v1'
      : `quiz_trainer_${deckId}_history_v1`;
  const mistakesKey =
    deckId === 'filosofiya-2026'
      ? 'filosofiya_quiz_2026_mistakes_v1'
      : `quiz_trainer_${deckId}_mistakes_v1`;
  const sessionKey = `quiz_trainer_${deckId}_active_session_v1`;

  const serializedQuestions = safeScriptJson(questions);
  const totalCount = questions.length;
  const blocksCount = blockIds.length;
  const blockRangeLabel =
    blocksCount > 1 ? `${blockIds[0]}–${blockIds[blocksCount - 1]}` : `${blockIds[0] ?? 1}`;

  return `<!doctype html>
<html lang="kk">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f5f4ef">
  <title>${escapeHtml(title)} — Оқу тренажері</title>
  <style>
    :root {
      --bg: #f5f4ef;
      --surface: #ffffff;
      --surface-2: #f9f8f4;
      --ink: #1e1e32;
      --ink-muted: #66657a;
      --ink-soft: #757489;
      --border: #e4e2dc;
      --border-strong: #d1ced8;
      --accent: #5448a8;
      --accent-hover: #42378f;
      --accent-soft: #eeecfa;
      --accent-ring: rgba(84, 72, 168, 0.22);
      --ok: #1f6b49;
      --ok-bg: #eaf7f0;
      --ok-border: #78be9b;
      --bad: #a12d3a;
      --bad-bg: #fff1f2;
      --bad-border: #e0929a;
      --warn: #9a5b08;
      --warn-bg: #fff8e7;
      --warn-border: #e9c275;
      --radius: 18px;
      --shadow: 0 14px 44px rgba(30, 30, 50, 0.06);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    body { margin: 0; min-height: 100vh; background: var(--bg); color: var(--ink); -webkit-font-smoothing: antialiased; overflow-x: hidden; }
    button, input, select { font: inherit; }
    button { cursor: pointer; }
    button:focus-visible, select:focus-visible { outline: 3px solid var(--accent-ring); outline-offset: 2px; }
    .tabular { font-variant-numeric: tabular-nums; }
    .shell { max-width: 1080px; margin: 0 auto; padding: 0 22px; min-height: 100vh; display: flex; flex-direction: column; }
    .topbar { min-height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 1px solid var(--border); padding: 10px 0; }
    .brand { display: flex; align-items: center; gap: 12px; font-weight: 800; font-size: 15px; letter-spacing: -0.02em; color: var(--ink); }
    .brand-mark { width: 40px; height: 40px; border-radius: 12px; background: linear-gradient(135deg, #5448a8, #7064c9); color: #fff; display: grid; place-items: center; font-size: 19px; font-weight: 800; box-shadow: 0 6px 16px rgba(84, 72, 168, 0.25); }
    .nav-tabs { display: flex; align-items: center; gap: 6px; background: #eae8e1; padding: 4px; border-radius: 12px; }
    .nav-tab { border: 0; background: transparent; color: var(--ink-muted); font-size: 13px; font-weight: 700; padding: 8px 14px; border-radius: 9px; white-space: nowrap; }
    .nav-tab.active { background: var(--surface); color: var(--ink); box-shadow: 0 2px 8px rgba(30, 30, 50, 0.06); }
    .main { flex: 1; padding: 36px 0 44px; }
    .home-grid { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: 36px; align-items: start; }
    .eyebrow { font-size: 12px; font-weight: 700; letter-spacing: 0.06em; color: var(--accent); }
    .hero h1 { font-size: clamp(32px, 4.4vw, 50px); line-height: 1.16; letter-spacing: -0.015em; font-weight: 700; margin: 12px 0 16px; text-wrap: balance; }
    .hero p { color: var(--ink-muted); font-size: 16px; line-height: 1.6; margin: 0; max-width: 480px; }
    .metrics-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 28px; }
    .metric-box { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 16px; }
    .metric-box b { display: block; font-size: 24px; letter-spacing: -0.03em; color: var(--ink); font-variant-numeric: tabular-nums; }
    .metric-box span { display: block; font-size: 12px; color: var(--ink-muted); margin-top: 3px; }
    .quick-stats { margin-top: 18px; background: var(--accent-soft); border: 1px solid #dcd7f5; border-radius: 14px; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px; color: #413885; flex-wrap: wrap; }
    .quick-stats button { border: 0; background: #fff; color: var(--accent); font-weight: 700; font-size: 12px; padding: 7px 12px; border-radius: 8px; white-space: nowrap; }
    .resume-banner { grid-column: 1 / -1; background: var(--surface); border: 1px solid #cfc7f5; border-radius: var(--radius); padding: 18px 20px; box-shadow: 0 10px 28px rgba(84, 72, 168, 0.08); display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .resume-title { font-size: 15px; font-weight: 700; color: var(--ink); margin: 4px 0 2px; }
    .resume-meta { font-size: 13px; color: var(--ink-muted); margin: 0; font-variant-numeric: tabular-nums; }
    .resume-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 28px; box-shadow: var(--shadow); }
    .card h2 { font-size: 23px; letter-spacing: -0.03em; margin: 8px 0 6px; }
    .card-sub { font-size: 14px; color: var(--ink-muted); margin: 0 0 22px; line-height: 1.5; }
    .field { display: block; margin-bottom: 16px; }
    .field-label { display: block; font-size: 13px; font-weight: 700; color: var(--ink); margin-bottom: 7px; }
    select { width: 100%; min-height: 48px; border: 1px solid var(--border-strong); border-radius: 11px; padding: 0 14px; background: #fff; color: var(--ink); font-size: 14px; }
    .split-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .btn { border: 0; border-radius: 11px; font-weight: 700; font-size: 14px; min-height: 46px; padding: 11px 18px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
    .btn-primary { background: var(--accent); color: #fff; }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-secondary { background: #eceaf5; color: #3c347a; }
    .btn-ghost { background: transparent; color: var(--ink-muted); }
    .btn-ghost:hover { background: #efeee9; color: var(--ink); }
    .btn-danger { background: var(--bad-bg); color: var(--bad); border: 1px solid var(--bad-border); }
    .btn-danger:hover { background: #ffe4e6; }
    .btn-outline { background: #fff; color: var(--ink-muted); border: 1px solid var(--border-strong); }
    .btn-outline:hover { border-color: var(--bad-border); color: var(--bad); }
    .btn-full { width: 100%; margin-top: 6px; }
    .home-actions { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .mistakes-card { margin-top: 20px; }
    .mistakes-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; }
    .mistakes-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .mistake-item { border: 1px solid var(--border); border-radius: 12px; background: var(--surface-2); padding: 12px 14px; }
    .mistake-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; margin-bottom: 4px; }
    .mistake-prompt { font-weight: 700; font-size: 14px; color: var(--ink); }
    .mistake-answer { font-size: 13px; color: var(--ok); font-weight: 600; margin-top: 4px; }
    .note-box { margin-top: 18px; padding: 12px 14px; border-radius: 11px; background: var(--surface-2); border: 1px solid var(--border); font-size: 12px; color: var(--ink-muted); line-height: 1.5; }
    .quiz-wrap { max-width: 780px; margin: 0 auto; }
    .quiz-hud { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
    .hud-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .timer-badge { padding: 4px 10px; border-radius: 8px; font-size: 13px; font-weight: 700; border: 1px solid var(--border); background: #fff; font-variant-numeric: tabular-nums; }
    .timer-badge.warn { background: var(--warn-bg); color: var(--warn); border-color: var(--warn-border); }
    .timer-badge.danger { background: var(--bad-bg); color: var(--bad); border-color: var(--bad-border); }
    .progress-track { height: 8px; background: #e3e1eb; border-radius: 999px; overflow: hidden; margin-bottom: 20px; }
    .progress-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #5448a8, #7b6fd4); transition: width 0.25s ease; }
    .q-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; font-size: 12px; font-weight: 700; }
    .q-title { font-size: clamp(20px, 2.8vw, 26px); line-height: 1.35; letter-spacing: -0.02em; margin: 0 0 22px; overflow-wrap: anywhere; }
    .choices { display: grid; gap: 10px; }
    .choice { display: flex; align-items: center; gap: 13px; width: 100%; text-align: left; border: 1px solid var(--border); border-radius: 12px; background: #fff; color: var(--ink); padding: 13px 14px; min-height: 54px; line-height: 1.45; }
    .choice:not(:disabled):hover { border-color: #9388d9; background: #faf9ff; }
    .choice-key { flex: 0 0 30px; height: 30px; border-radius: 8px; background: #f1eff7; color: #5a528f; font-size: 12px; font-weight: 800; display: grid; place-items: center; }
    .choice.correct { border-color: var(--ok-border); background: var(--ok-bg); color: var(--ok); }
    .choice.correct .choice-key { background: #c8ebd8; color: var(--ok); }
    .choice.wrong { border-color: var(--bad-border); background: var(--bad-bg); color: var(--bad); }
    .choice.wrong .choice-key { background: #f5cfd3; color: var(--bad); }
    .choice:disabled { cursor: default; }
    .feedback { margin-top: 16px; padding: 12px 15px; border-radius: 11px; font-size: 14px; font-weight: 600; line-height: 1.45; background: var(--ok-bg); color: var(--ok); border: 1px solid var(--ok-border); }
    .feedback.bad { background: var(--bad-bg); color: var(--bad); border-color: var(--bad-border); }
    .open-box textarea { width: 100%; min-height: 104px; border: 1px solid var(--border-strong); border-radius: 11px; padding: 12px 14px; background: var(--surface-2); color: var(--ink); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; line-height: 1.5; resize: vertical; }
    .open-answer { margin-top: 14px; padding: 14px 16px; border-radius: 12px; background: var(--ok-bg); border: 1px solid var(--ok-border); color: #154d34; font-size: 14px; line-height: 1.6; }
    pre.sql-code { margin: 8px 0 0; padding: 13px 15px; border-radius: 10px; background: #1e1e2e; color: #cdd6f4; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; line-height: 1.5; overflow-x: auto; white-space: pre; }
    .open-grade { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
    .quiz-actions { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 22px; }
    .end-wrap { max-width: 760px; margin: 0 auto; }
    .end-hero { text-align: center; }
    .ring-wrap { position: relative; width: 144px; height: 144px; margin: 18px auto; display: grid; place-items: center; }
    .ring-text { position: absolute; font-size: 32px; font-weight: 800; color: var(--accent); font-variant-numeric: tabular-nums; }
    .end-stats-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 22px 0; }
    .end-stat { background: var(--surface-2); border: 1px solid var(--border); border-radius: 12px; padding: 12px; }
    .end-stat b { display: block; font-size: 19px; font-variant-numeric: tabular-nums; }
    .end-stat span { font-size: 12px; color: var(--ink-muted); }
    .end-actions { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 20px; }
    .review-section { margin-top: 28px; border-top: 1px solid var(--border); padding-top: 22px; }
    .review-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
    .filter-pills { display: flex; gap: 4px; flex-wrap: wrap; background: #eae8e1; padding: 4px; border-radius: 12px; }
    .filter-pill { border: 0; background: transparent; color: var(--ink-muted); font-size: 12px; font-weight: 700; padding: 6px 12px; border-radius: 8px; }
    .filter-pill.active { background: #fff; color: var(--ink); box-shadow: 0 2px 6px rgba(0,0,0,0.06); }
    .review-item { border-top: 1px solid var(--border); padding: 14px 0; font-size: 14px; line-height: 1.5; }
    .review-item b { display: block; margin-bottom: 4px; }
    .review-item p { margin: 3px 0; color: var(--ink-muted); }
    .review-item .ok { color: var(--ok); font-weight: 600; }
    .review-item .no { color: var(--bad); font-weight: 600; }
    .stats-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 22px; }
    .stats-head h1 { font-size: 30px; letter-spacing: -0.03em; margin: 6px 0 0; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 24px; }
    .kpi-card { background: var(--surface); border: 1px solid var(--border); border-radius: 15px; padding: 18px; }
    .kpi-card b { display: block; font-size: 26px; letter-spacing: -0.03em; color: var(--ink); font-variant-numeric: tabular-nums; }
    .kpi-card span { display: block; font-size: 12px; color: var(--ink-muted); margin-top: 4px; }
    .stats-columns { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 20px; align-items: start; }
    .block-list { display: grid; gap: 12px; }
    .block-row { display: grid; grid-template-columns: 74px 1fr auto; align-items: center; gap: 12px; font-size: 13px; font-variant-numeric: tabular-nums; }
    .bar-bg { height: 8px; background: #eceaf3; border-radius: 999px; overflow: hidden; }
    .bar-val { height: 100%; background: var(--accent); border-radius: 999px; }
    .history-list { display: grid; gap: 10px; }
    .history-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 13px 14px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface-2); }
    .history-item-title { font-weight: 700; font-size: 14px; }
    .history-item-meta { font-size: 12px; color: var(--ink-muted); margin-top: 3px; font-variant-numeric: tabular-nums; }
    .history-badge { font-weight: 800; font-size: 16px; color: var(--accent); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .empty-state { text-align: center; padding: 28px 16px; color: var(--ink-muted); font-size: 14px; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(20, 20, 35, 0.45); display: grid; place-items: center; padding: 20px; z-index: 50; }
    .modal-box { background: var(--surface); border-radius: 18px; padding: 24px; max-width: 400px; width: 100%; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18); }
    .modal-box h3 { margin: 0 0 8px; font-size: 19px; }
    .modal-box p { margin: 0 0 20px; font-size: 14px; color: var(--ink-muted); line-height: 1.5; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 10px; }
    .footer { text-align: center; font-size: 12px; color: var(--ink-soft); padding: 16px 0 24px; border-top: 1px solid var(--border); }
    @media (max-width: 820px) { .home-grid, .stats-columns { grid-template-columns: 1fr; } .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 560px) { .shell { padding: 0 16px; } .topbar { gap: 8px; } .brand { gap: 8px; font-size: 14px; } .brand-mark { width: 34px; height: 34px; font-size: 16px; } .nav-tab { padding: 6px 10px; font-size: 12px; } .card { padding: 20px; } .split-2, .end-stats-grid { grid-template-columns: 1fr; } .quiz-actions { flex-wrap: wrap; } .quiz-actions .btn-primary { flex: 1; } }
  </style>
</head>
<body>
  <div class="shell">
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">${escapeHtml(mark)}</div>
        <span>${escapeHtml(title)}</span>
      </div>
      <nav class="nav-tabs" aria-label="Негізгі мәзір">
        <button id="nav-setup" class="nav-tab active" type="button">Тест тапсыру</button>
        <button id="nav-stats" class="nav-tab" type="button">Статистика</button>
      </nav>
    </header>
    <main class="main">
      <section id="view-setup" class="home-grid">
        <div id="resume-session-banner" class="resume-banner" hidden>
          <div>
            <div class="eyebrow">Аяқталмаған тест сақталған</div>
            <p class="resume-title">${escapeHtml(title)}</p>
            <p id="resume-session-meta" class="resume-meta"></p>
          </div>
          <div class="resume-actions">
            <button id="discard-session-btn" class="btn btn-outline" style="min-height:42px;padding:8px 16px;font-size:13px;" type="button">Жаңадан бастау</button>
            <button id="resume-session-btn" class="btn btn-primary" style="min-height:42px;padding:8px 18px;font-size:13px;" type="button">Жалғастыру</button>
          </div>
        </div>
        <div class="hero">
          <div class="eyebrow">${escapeHtml(shortTitle)} · Оқу тренажері</div>
          <h1>Біліміңді сынап көр.</h1>
          <p>${blocksCount} ${blockNoun === 'тест' ? 'тесттегі' : `${escapeHtml(blockNoun)}тағы`} ${totalCount} сұрақты бөлім бойынша немесе аралас күйде тапсыр. Уақыт шектеуін баптап, нәтижелер тарихын және қателермен жұмысты бақыла.</p>
          <div class="metrics-row">
            <div class="metric-box"><b>${totalCount}</b><span>барлық сұрақ</span></div>
            <div class="metric-box"><b>${blocksCount}</b><span>оқу ${escapeHtml(blockUnitPlural)}</span></div>
            <div class="metric-box"><b id="home-best-pct">—</b><span>үздік нәтиже</span></div>
          </div>
          <div id="quick-stats-bar" class="quick-stats" hidden>
            <span id="quick-stats-text" class="tabular"></span>
            <button id="quick-stats-btn" type="button">Толығырақ →</button>
          </div>
          <div id="home-mistakes-bar" class="home-actions" hidden>
            <button id="home-retry-mistakes-btn" class="btn btn-danger" style="min-height:42px;padding:8px 16px;font-size:13px;" type="button">Қателерді қайта тапсыру (0)</button>
          </div>
        </div>
        <div class="card">
          <div class="eyebrow">Дайындық</div>
          <h2>Тестті баптау</h2>
          <p class="card-sub">Тест нөмірін, сұрақ санын және уақыт режимін таңда.</p>
          <label class="field">
            <span class="field-label">Тестті таңдау</span>
            <select id="block-select">
              <option value="all">Барлық ${escapeHtml(blockNoun)} · ${totalCount} сұрақ</option>
              ${blockOptionsHtml}
            </select>
          </label>
          <div class="split-2">
            <label class="field">
              <span class="field-label">Сұрақ саны</span>
              <select id="count-select">
                <option value="10">10 сұрақ</option>
                <option value="15">15 сұрақ</option>
                <option value="20" selected>20 сұрақ</option>
                <option value="50">50 сұрақ</option>
                <option value="all">Барлығы</option>
              </select>
            </label>
            <label class="field">
              <span class="field-label">Уақыт шектеуі</span>
              <select id="timer-select">
                <option value="none">Таймерсіз (еркін)</option>
                <option value="q30" selected>Әр сұраққа 30 сек</option>
                <option value="q45">Әр сұраққа 45 сек</option>
                <option value="t5">Жалпы 5 минут</option>
                <option value="t10">Жалпы 10 минут</option>
                <option value="t20">Жалпы 20 минут</option>
              </select>
            </label>
          </div>
          <button id="start-btn" class="btn btn-primary btn-full" type="button">Ойынды бастау →</button>
          <div class="note-box"><b>Кеңес:</b> Әр ойында сұрақтар мен жауап нұсқалары араласады. Пернетақтадан <b>1–5</b> батырмаларымен жауап беруге болады.</div>
        </div>
      </section>
      <section id="view-quiz" class="quiz-wrap" hidden>
        <div class="quiz-hud">
          <div style="font-size:14px;font-weight:700;"><span id="hud-progress" class="tabular">Сұрақ 1 / 20</span></div>
          <div class="hud-right">
            <span id="hud-timer" class="timer-badge" hidden>00:30</span>
            <span id="hud-score" class="tabular" style="font-size:13px;font-weight:700;color:var(--accent);">0 ұпай</span>
            <button id="quit-btn" class="btn btn-ghost" style="min-height:36px;padding:6px 10px;font-size:13px;" type="button">Шығу</button>
          </div>
        </div>
        <div class="progress-track" role="progressbar" aria-label="Ойын барысы" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div id="progress-fill" class="progress-fill"></div></div>
        <div class="card">
          <div class="q-meta"><span id="q-block-tag" style="color:var(--accent);">1-${escapeHtml(blockNoun)}</span><span id="q-num-tag" class="tabular" style="color:var(--ink-soft);"></span></div>
          <h2 id="q-prompt" class="q-title"></h2>
          <div id="q-choices" class="choices" role="group" aria-label="Жауап нұсқалары"></div>
          <div id="q-open-wrap" class="open-box" hidden>
            <textarea id="q-scratchpad" placeholder="Өз жауабыңды немесе SQL кодыңды жазып тексер (міндетті емес)..."></textarea>
            <div id="q-open-answer" class="open-answer" hidden></div>
            <div id="q-open-grade" class="open-grade" hidden>
              <button id="open-miss-btn" class="btn btn-danger" type="button">Қайталау керек</button>
              <button id="open-ok-btn" class="btn btn-secondary" style="background:var(--ok-bg);color:var(--ok);border:1px solid var(--ok-border);" type="button">Білдім</button>
            </div>
          </div>
          <div id="q-feedback" class="feedback" aria-live="polite" hidden></div>
          <div class="quiz-actions">
            <button id="skip-btn" class="btn btn-ghost" type="button">Өткізу</button>
            <button id="reveal-btn" class="btn btn-secondary" type="button" hidden>Дұрыс жауапты көрсету</button>
            <button id="next-btn" class="btn btn-primary" type="button" hidden>Келесі →</button>
          </div>
        </div>
      </section>
      <section id="view-end" class="end-wrap" hidden>
        <div class="card">
          <div class="end-hero">
            <div id="end-eyebrow" class="eyebrow">Раунд аяқталды</div>
            <h1 id="end-heading" style="font-size:32px;letter-spacing:-0.04em;margin:8px 0;">Жарайсың!</h1>
            <div class="ring-wrap">
              <svg width="144" height="144" style="transform:rotate(-90deg)" aria-hidden="true">
                <circle cx="72" cy="72" r="67" fill="#eeecfa" stroke="#d7d1f3" stroke-width="10"></circle>
                <circle id="end-ring-arc" cx="72" cy="72" r="67" fill="none" stroke="#5448a8" stroke-width="10" stroke-linecap="round" stroke-dasharray="421" stroke-dashoffset="421"></circle>
              </svg>
              <span class="ring-text" id="end-ring">0%</span>
            </div>
            <p id="end-summary" class="card-sub" style="margin-bottom:0;"></p>
            <div class="end-stats-grid">
              <div class="end-stat"><b id="end-correct">0 / 0</b><span>дұрыс жауап</span></div>
              <div class="end-stat"><b id="end-time">00:00</b><span>жұмсалған уақыт</span></div>
              <div class="end-stat"><b id="end-mode">Таймерсіз</b><span>уақыт режимі</span></div>
            </div>
            <div class="end-actions">
              <button id="retry-mistakes-btn" class="btn btn-danger" type="button" hidden>Қателерді қайта тапсыру (0)</button>
              <button id="retry-btn" class="btn btn-primary" type="button">Қайта ойнау</button>
              <button id="toggle-review-btn" class="btn btn-secondary" type="button">Жауаптарды қарау</button>
              <button id="to-stats-btn" class="btn btn-secondary" type="button">Статистика</button>
              <button id="to-setup-btn" class="btn btn-ghost" type="button">Баптауға оралу</button>
            </div>
            <p id="end-mistakes-note" class="card-sub" style="margin:12px 0 0;font-size:12px;" hidden></p>
          </div>
          <div id="review-section" class="review-section" hidden>
            <div class="review-header">
              <h2 style="margin:0;font-size:20px;">Жауаптарды шолу</h2>
              <div class="filter-pills">
                <button class="filter-pill active" data-filter="all" type="button">Барлығы</button>
                <button class="filter-pill" data-filter="wrong" type="button">Тек қателер</button>
                <button class="filter-pill" data-filter="correct" type="button">Дұрыстары</button>
              </div>
            </div>
            <div id="review-list"></div>
          </div>
        </div>
      </section>
      <section id="view-stats" hidden>
        <div class="stats-head">
          <div><div class="eyebrow">Оқу үлгерімі</div><h1>Статистика және нәтижелер тарихы</h1></div>
          <button id="clear-stats-btn" class="btn btn-danger" style="min-height:42px;padding:8px 14px;font-size:13px;" type="button">Тарихты тазалау</button>
        </div>
        <div class="kpi-grid">
          <div class="kpi-card"><b id="st-rounds">0</b><span>тапсырылған тест</span></div>
          <div class="kpi-card"><b id="st-avg">0%</b><span>орташа нәтиже</span></div>
          <div class="kpi-card"><b id="st-best">0%</b><span>ең үздік нәтиже</span></div>
          <div class="kpi-card"><b id="st-total-q">0</b><span>жауап берілген сұрақ</span></div>
        </div>
        <div class="stats-columns">
          <div class="card"><h2 style="margin-top:0;font-size:19px;">Тесттер бойынша үлгерім</h2><p class="card-sub" style="margin-bottom:16px;">Әр ${escapeHtml(blockNoun)} бойынша дұрыс жауап үлесі (${escapeHtml(blockRangeLabel)})</p><div id="block-stats-list" class="block-list"></div></div>
          <div class="card"><h2 style="margin-top:0;font-size:19px;">Соңғы нәтижелер</h2><p class="card-sub" style="margin-bottom:16px;">Аяқталған ойындар тізімі</p><div id="history-list" class="history-list"></div></div>
        </div>
        <div class="card mistakes-card">
          <div class="mistakes-head">
            <div>
              <h2 style="margin-top:0;font-size:19px;">Қателермен жұмыс</h2>
              <p class="card-sub" style="margin-bottom:0;">Қате жіберілген сұрақтар осында сақталады. Дұрыс жауап бергенде тізімнен автоматты түрде алынады.</p>
            </div>
            <div id="stats-mistakes-actions" class="mistakes-actions" hidden>
              <button id="stats-retry-mistakes-btn" class="btn btn-primary" style="min-height:42px;padding:8px 16px;font-size:13px;" type="button">Қателерді қайта тапсыру (0)</button>
              <button id="clear-mistakes-btn" class="btn btn-outline" style="min-height:42px;padding:8px 14px;font-size:13px;" type="button">Тізімді тазалау</button>
            </div>
          </div>
          <div id="mistakes-list" class="history-list"></div>
        </div>
      </section>
    </main>
    <footer class="footer">${escapeHtml(title)} · Барлық ${totalCount} сұрақ · Интернетсіз жұмыс істейді</footer>
  </div>
  <div id="confirm-modal" class="modal-backdrop" hidden role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal-box">
      <h3 id="modal-title">Растау</h3>
      <p id="modal-desc"></p>
      <div class="modal-actions">
        <button id="modal-cancel" class="btn btn-ghost" type="button">Болдырмау</button>
        <button id="modal-confirm" class="btn btn-danger" type="button">Иә, растаймын</button>
      </div>
    </div>
  </div>
  <script>
    'use strict';
    const QUESTIONS = ${serializedQuestions};
    const BLOCK_IDS = ${safeScriptJson(blockIds)};
    const BLOCK_NOUN = ${safeScriptJson(blockNoun)};
    const BLOCK_LABELS = ${safeScriptJson(blockLabels)};
    const STORAGE_KEY = ${safeScriptJson(historyKey)};
    const MISTAKES_STORAGE_KEY = ${safeScriptJson(mistakesKey)};
    const SESSION_STORAGE_KEY = ${safeScriptJson(sessionKey)};
    const $ = id => document.getElementById(id);
    const TIMER_LABELS = { none: 'Таймерсіз', q30: '30 сек / сұрақ', q45: '45 сек / сұрақ', t5: 'Жалпы 5 мин', t10: 'Жалпы 10 мин', t20: 'Жалпы 20 мин' };
    let state = { pool: [], current: 0, score: 0, answers: [], locked: false, selectedChoiceIndex: null, currentTimedOut: false, block: 'all', timerMode: 'q30', sessionMode: 'normal', timerId: null, secondsLeft: 0, startedAt: 0, elapsedBase: 0, elapsedSec: 0, reviewFilter: 'all' };
    let modalAction = null;
    function getQuestionKey(q) { return q.block + '::' + q.prompt; }
    function loadHistory() { try { const r = localStorage.getItem(STORAGE_KEY); const p = r ? JSON.parse(r) : []; return Array.isArray(p) ? p : []; } catch { return []; } }
    function saveHistory(list) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 60))); } catch {} }
    function loadMistakes() { try { const r = localStorage.getItem(MISTAKES_STORAGE_KEY); const p = r ? JSON.parse(r) : []; return Array.isArray(p) ? p : []; } catch { return []; } }
    function saveMistakes(list) { try { localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(list)); } catch {} }
    function getElapsedSecNow() { const active = state.startedAt > 0 ? Math.max(0, Math.round((Date.now() - state.startedAt) / 1000)) : 0; return (state.elapsedBase || 0) + active; }
    function saveActiveSession() {
      try {
        if (!state.pool || !state.pool.length || $('view-quiz').hidden) return;
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
          pool: state.pool,
          current: state.current,
          score: state.score,
          answers: state.answers,
          locked: Boolean(state.locked),
          selectedChoiceIndex: state.selectedChoiceIndex,
          currentTimedOut: Boolean(state.currentTimedOut),
          block: state.block,
          timerMode: state.timerMode,
          sessionMode: state.sessionMode,
          secondsLeft: state.secondsLeft,
          elapsedBase: getElapsedSecNow()
        }));
      } catch {}
    }
    function loadActiveSession() {
      try {
        const raw = localStorage.getItem(SESSION_STORAGE_KEY);
        if (!raw) return null;
        const p = JSON.parse(raw);
        if (!p || !Array.isArray(p.pool) || !p.pool.length || !Array.isArray(p.answers)) return null;
        if (typeof p.current !== 'number' || p.current < 0 || p.current >= p.pool.length) return null;
        return p;
      } catch { return null; }
    }
    function clearActiveSession() { try { localStorage.removeItem(SESSION_STORAGE_KEY); } catch {} }
    function mergeMistakes(existing, answers) {
      const map = new Map();
      existing.forEach(item => { if (item && item.key) map.set(item.key, item); });
      const nowIso = new Date().toISOString();
      answers.forEach(a => {
        const key = getQuestionKey(a.q);
        if (a.ok) map.delete(key);
        else {
          const prev = map.get(key);
          map.set(key, { key, block: a.q.block, prompt: a.q.prompt, wrongCount: (prev ? prev.wrongCount : 0) + 1, lastWrongAt: nowIso, lastSelected: a.selected });
        }
      });
      return Array.from(map.values()).sort((a, b) => (b.lastWrongAt !== a.lastWrongAt ? String(b.lastWrongAt).localeCompare(String(a.lastWrongAt)) : b.wrongCount - a.wrongCount));
    }
    function getMistakeQuestions(mistakes) {
      const byKey = new Map();
      QUESTIONS.forEach(q => byKey.set(getQuestionKey(q), q));
      const res = [];
      mistakes.forEach(m => { const q = byKey.get(m.key); if (q) res.push(q); });
      return res;
    }
    function shuffle(arr) { const c = arr.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; }
    function formatTime(sec) { const s = Math.max(0, Math.floor(sec)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
    function stopTimer() { if (state.timerId !== null) { clearInterval(state.timerId); state.timerId = null; } }
    function showView(name) { ['setup', 'quiz', 'end', 'stats'].forEach(v => { $('view-' + v).hidden = v !== name; }); $('nav-setup').classList.toggle('active', name !== 'stats'); $('nav-stats').classList.toggle('active', name === 'stats'); window.scrollTo(0, 0); }
    function refreshCountChoices() {
      const block = $('block-select').value;
      const total = block === 'all' ? QUESTIONS.length : QUESTIONS.filter(q => q.block === Number(block)).length;
      const sel = $('count-select');
      for (const opt of sel.options) {
        if (opt.value !== 'all') opt.disabled = Number(opt.value) > total;
        else opt.textContent = 'Барлығы (' + total + ' сұрақ)';
      }
      if (sel.selectedOptions[0] && sel.selectedOptions[0].disabled) sel.value = 'all';
    }
    function updateHomeSummary() {
      const history = loadHistory();
      if (!history.length) { $('home-best-pct').textContent = '—'; $('quick-stats-bar').hidden = true; }
      else {
        $('home-best-pct').textContent = Math.max(...history.map(h => h.percent)) + '%';
        const last = history[0];
        $('quick-stats-bar').hidden = false;
        $('quick-stats-text').textContent = 'Тапсырылған тест: ' + history.length + ' · Соңғысы: ' + last.percent + '% (' + last.score + '/' + last.total + ')';
      }
      const mistakeQs = getMistakeQuestions(loadMistakes());
      $('home-mistakes-bar').hidden = mistakeQs.length === 0;
      $('home-retry-mistakes-btn').textContent = 'Қателерді қайта тапсыру (' + mistakeQs.length + ')';
      const saved = loadActiveSession();
      const banner = $('resume-session-banner');
      if (!saved) { banner.hidden = true; }
      else {
        banner.hidden = false;
        const unit = isOpenQuestion(saved.pool[0]) ? 'білдім' : 'ұпай';
        const timerTxt = saved.timerMode && saved.timerMode !== 'none' ? ' · Қалған уақыт: ' + formatTime(saved.secondsLeft || 0) : '';
        $('resume-session-meta').textContent = 'Сұрақ ' + (saved.current + 1) + ' / ' + saved.pool.length + ' · ' + (saved.score || 0) + ' ' + unit + timerTxt;
      }
    }
    function updateTimerBadge() {
      const b = $('hud-timer');
      if (state.timerMode === 'none') { b.hidden = true; return; }
      b.hidden = false;
      const warnT = state.timerMode.startsWith('t') ? 60 : 20;
      const dangerT = state.timerMode.startsWith('t') ? 20 : 10;
      b.classList.remove('warn', 'danger');
      if (state.secondsLeft <= dangerT) { b.classList.add('danger'); b.textContent = formatTime(state.secondsLeft) + ' · Аз қалды'; }
      else if (state.secondsLeft <= warnT) { b.classList.add('warn'); b.textContent = formatTime(state.secondsLeft); }
      else { b.textContent = formatTime(state.secondsLeft); }
    }
    function startQuestionTimerIfNeeded(keepExisting) {
      if (!state.timerMode.startsWith('q')) return;
      stopTimer();
      if (!keepExisting) state.secondsLeft = state.timerMode === 'q30' ? 30 : 45;
      updateTimerBadge();
      state.timerId = setInterval(() => { state.secondsLeft--; updateTimerBadge(); if (state.secondsLeft <= 0) { stopTimer(); handleAnswer(null, true); } }, 1000);
    }
    function startTotalTimerIfNeeded(keepExisting) {
      if (!state.timerMode.startsWith('t')) return;
      stopTimer();
      if (!keepExisting) state.secondsLeft = Number(state.timerMode.slice(1)) * 60;
      updateTimerBadge();
      state.timerId = setInterval(() => { state.secondsLeft--; updateTimerBadge(); if (state.secondsLeft <= 0) { stopTimer(); finishQuiz(true); } }, 1000);
    }
    function launchPool(questionsList, block, timerMode, sessionMode) {
      stopTimer();
      const pool = shuffle(questionsList).map(q => ({ ...q, choices: shuffle(q.answers.map((text, idx) => ({ text, correct: idx === 0 }))) }));
      const initSec = timerMode === 'q30' ? 30 : timerMode === 'q45' ? 45 : timerMode.startsWith('t') ? Number(timerMode.slice(1)) * 60 : 0;
      state = { pool, current: 0, score: 0, answers: [], locked: false, selectedChoiceIndex: null, currentTimedOut: false, block, timerMode, sessionMode, timerId: null, secondsLeft: initSec, startedAt: Date.now(), elapsedBase: 0, elapsedSec: 0, reviewFilter: 'all' };
      showView('quiz');
      if (timerMode === 'none') $('hud-timer').hidden = true;
      else if (timerMode.startsWith('t')) startTotalTimerIfNeeded(false);
      renderQuestion();
      saveActiveSession();
    }
    function resumeSavedSession() {
      const saved = loadActiveSession();
      if (!saved) return;
      stopTimer();
      const restoredSec = saved.timerMode !== 'none' && !saved.locked && (saved.secondsLeft || 0) <= 0 ? 1 : (saved.secondsLeft || 0);
      state = {
        pool: saved.pool,
        current: saved.current,
        score: saved.score || 0,
        answers: saved.answers || [],
        locked: Boolean(saved.locked),
        selectedChoiceIndex: typeof saved.selectedChoiceIndex === 'number' ? saved.selectedChoiceIndex : null,
        currentTimedOut: Boolean(saved.currentTimedOut),
        block: saved.block || 'all',
        timerMode: saved.timerMode || 'none',
        sessionMode: saved.sessionMode === 'mistakes' ? 'mistakes' : 'normal',
        timerId: null,
        secondsLeft: restoredSec,
        startedAt: Date.now(),
        elapsedBase: saved.elapsedBase || 0,
        elapsedSec: 0,
        reviewFilter: 'all'
      };
      showView('quiz');
      if (state.timerMode === 'none') $('hud-timer').hidden = true;
      else if (state.timerMode.startsWith('t')) startTotalTimerIfNeeded(true);
      renderQuestion(true);
    }
    function startQuiz() {
      const block = $('block-select').value;
      const countVal = $('count-select').value;
      const timerMode = $('timer-select').value;
      const filtered = QUESTIONS.filter(q => block === 'all' || q.block === Number(block));
      const count = countVal === 'all' ? filtered.length : Math.min(Number(countVal), filtered.length);
      launchPool(shuffle(filtered).slice(0, count), block, timerMode, 'normal');
    }
    function startMistakesQuiz(questionsList) {
      if (!questionsList || !questionsList.length) return;
      launchPool(questionsList, 'all', 'none', 'mistakes');
    }
    function startSavedMistakesQuiz() {
      startMistakesQuiz(getMistakeQuestions(loadMistakes()));
    }
    function isOpenQuestion(q) { return !q.answers || q.answers.length <= 1; }
    function formatBlockTag(b) { return BLOCK_LABELS[b] || (b + '-' + BLOCK_NOUN); }
    function renderOpenAnswer(container, q) {
      container.replaceChildren();
      const text = (q.answers && q.answers[0]) || '';
      if (q.isCode || text.includes('\\n')) {
        const pre = document.createElement('pre'); pre.className = 'sql-code'; pre.textContent = text; container.appendChild(pre);
      } else {
        const div = document.createElement('div'); div.textContent = text; container.appendChild(div);
      }
    }
    function renderQuestion(keepRestored) {
      const q = state.pool[state.current];
      const idx = state.current;
      const total = state.pool.length;
      if (!keepRestored) {
        state.locked = false;
        state.selectedChoiceIndex = null;
        state.currentTimedOut = false;
      }
      $('hud-progress').textContent = 'Сұрақ ' + (idx + 1) + ' / ' + total;
      $('hud-score').textContent = state.score + ' ұпай';
      const pct = Math.round(((idx + (state.locked ? 1 : 0)) / total) * 100);
      $('progress-fill').style.width = pct + '%';
      document.querySelector('.progress-track').setAttribute('aria-valuenow', String(pct));
      $('q-block-tag').textContent = (state.sessionMode === 'mistakes' ? 'Қателермен жұмыс · ' : '') + formatBlockTag(q.block);
      $('q-num-tag').textContent = (q.sourceId ? '№' + q.sourceId + ' · ' : '') + (idx + 1) + ' / ' + total;
      $('q-prompt').textContent = q.prompt;
      const choicesEl = $('q-choices');
      choicesEl.replaceChildren();
      const openMode = isOpenQuestion(q);
      choicesEl.hidden = openMode;
      $('q-open-wrap').hidden = !openMode;
      $('q-scratchpad').value = '';
      $('q-scratchpad').disabled = state.locked;
      $('q-open-answer').hidden = true;
      $('q-open-grade').hidden = true;
      $('reveal-btn').hidden = !openMode || state.locked;
      if (!openMode) {
        q.choices.forEach((choice, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'choice';
          if (state.locked) {
            btn.disabled = true;
            if (choice.correct) btn.classList.add('correct');
            else if (i === state.selectedChoiceIndex) btn.classList.add('wrong');
          }
          const key = document.createElement('span');
          key.className = 'choice-key';
          key.setAttribute('aria-hidden', 'true');
          key.textContent = String.fromCharCode(65 + i);
          const txt = document.createElement('span');
          txt.textContent = choice.text;
          btn.append(key, txt);
          btn.addEventListener('click', () => handleAnswer(i, false));
          choicesEl.appendChild(btn);
        });
      } else if (state.locked) {
        renderOpenAnswer($('q-open-answer'), q);
        $('q-open-answer').hidden = false;
      }
      if (state.locked) {
        const fb = $('q-feedback');
        fb.hidden = false;
        const chosen = state.selectedChoiceIndex !== null ? q.choices[state.selectedChoiceIndex] : null;
        const ok = !openMode && Boolean(chosen && chosen.correct);
        fb.classList.toggle('bad', !ok);
        fb.textContent = openMode
          ? (state.currentTimedOut ? '✕ Уақыт аяқталды! Эталон жауап көрсетілді.' : '✕ Өткізілді. Эталон жауап көрсетілді.')
          : ok
            ? '✓ Дұрыс! Жарайсың.'
            : state.currentTimedOut
              ? '✕ Уақыт аяқталды! Дұрыс жауап жасыл түспен белгіленді.'
              : state.selectedChoiceIndex === null
                ? '✕ Өткізілді. Дұрыс жауап жасыл түспен белгіленді.'
                : '✕ Қате жауап. Дұрыс жауап жасыл түспен белгіленді.';
        $('skip-btn').hidden = true;
        $('next-btn').hidden = false;
        $('next-btn').textContent = state.current === state.pool.length - 1 ? 'Нәтижені көру →' : 'Келесі →';
        updateTimerBadge();
      } else {
        $('q-feedback').hidden = true;
        $('next-btn').hidden = true;
        $('skip-btn').hidden = false;
        if (state.timerMode.startsWith('q')) startQuestionTimerIfNeeded(Boolean(keepRestored));
      }
    }
    function handleOpenReveal() {
      const q = state.pool[state.current];
      renderOpenAnswer($('q-open-answer'), q);
      $('q-open-answer').hidden = false;
      $('q-open-grade').hidden = false;
      $('reveal-btn').hidden = true;
      $('skip-btn').hidden = true;
    }
    function handleSelfGrade(ok) {
      if (state.locked) return;
      state.locked = true;
      if (state.timerMode.startsWith('q')) stopTimer();
      const q = state.pool[state.current];
      const draft = $('q-scratchpad').value.trim();
      if (ok) state.score++;
      state.answers.push({ q, selected: draft || (ok ? 'Білдім' : 'Қайталау керек'), timedOut: false, ok });
      state.current++;
      if (state.current >= state.pool.length) finishQuiz(false);
      else {
        renderQuestion();
        saveActiveSession();
      }
    }
    function handleAnswer(choiceIndex, timedOut) {
      if (state.locked) return;
      state.locked = true;
      state.selectedChoiceIndex = choiceIndex;
      state.currentTimedOut = Boolean(timedOut);
      if (state.timerMode.startsWith('q')) stopTimer();
      const q = state.pool[state.current];
      if (isOpenQuestion(q)) {
        state.answers.push({ q, selected: null, timedOut: Boolean(timedOut), ok: false });
        $('q-scratchpad').disabled = true;
        renderOpenAnswer($('q-open-answer'), q);
        $('q-open-answer').hidden = false;
        $('q-open-grade').hidden = true;
        $('reveal-btn').hidden = true;
        const fb = $('q-feedback'); fb.hidden = false; fb.classList.add('bad');
        fb.textContent = timedOut ? '✕ Уақыт аяқталды! Эталон жауап көрсетілді.' : '✕ Өткізілді. Эталон жауап көрсетілді.';
        $('skip-btn').hidden = true;
        $('next-btn').hidden = false;
        $('next-btn').textContent = state.current === state.pool.length - 1 ? 'Нәтижені көру →' : 'Келесі →';
        saveActiveSession();
        return;
      }
      const chosen = choiceIndex === null ? null : q.choices[choiceIndex];
      const ok = Boolean(chosen && chosen.correct);
      if (ok) state.score++;
      state.answers.push({ q, selected: chosen ? chosen.text : null, timedOut: Boolean(timedOut), ok });
      const buttons = $('q-choices').querySelectorAll('.choice');
      q.choices.forEach((c, idx) => { buttons[idx].disabled = true; if (c.correct) buttons[idx].classList.add('correct'); else if (idx === choiceIndex) buttons[idx].classList.add('wrong'); });
      const fb = $('q-feedback');
      fb.hidden = false;
      fb.classList.toggle('bad', !ok);
      fb.textContent = ok ? '✓ Дұрыс! Жарайсың.' : timedOut ? '✕ Уақыт аяқталды! Дұрыс жауап жасыл түспен белгіленді.' : choiceIndex === null ? '✕ Өткізілді. Дұрыс жауап жасыл түспен белгіленді.' : '✕ Қате жауап. Дұрыс жауап жасыл түспен белгіленді.';
      $('hud-score').textContent = state.score + ' ұпай';
      const pct = Math.round(((state.current + 1) / state.pool.length) * 100);
      $('progress-fill').style.width = pct + '%';
      $('skip-btn').hidden = true;
      $('next-btn').hidden = false;
      $('next-btn').textContent = state.current === state.pool.length - 1 ? 'Нәтижені көру →' : 'Келесі →';
      saveActiveSession();
    }
    function nextQuestion() { if (!state.locked) return; state.current++; if (state.current >= state.pool.length) finishQuiz(false); else { renderQuestion(); saveActiveSession(); } }
    function finishQuiz(totalTimedOut) {
      stopTimer();
      clearActiveSession();
      state.elapsedSec = Math.max(1, getElapsedSecNow());
      if (totalTimedOut) { for (let i = state.answers.length; i < state.pool.length; i++) state.answers.push({ q: state.pool[i], selected: null, timedOut: true, ok: false }); }
      const total = state.pool.length;
      const percent = total > 0 ? Math.round((state.score / total) * 100) : 0;
      const blockBreakdown = {};
      state.answers.forEach(a => { const b = a.q.block; if (!blockBreakdown[b]) blockBreakdown[b] = { total: 0, correct: 0 }; blockBreakdown[b].total++; if (a.ok) blockBreakdown[b].correct++; });
      const history = loadHistory();
      history.unshift({ id: Date.now(), date: new Date().toISOString(), block: state.block, score: state.score, total, percent, elapsedSec: state.elapsedSec, timerMode: state.timerMode, sessionMode: state.sessionMode, blockBreakdown });
      saveHistory(history);
      saveMistakes(mergeMistakes(loadMistakes(), state.answers));
      updateHomeSummary();
      const wrongQuestions = state.answers.filter(a => !a.ok).map(a => a.q);
      $('end-eyebrow').textContent = state.sessionMode === 'mistakes' ? 'Қателермен жұмыс аяқталды' : 'Раунд аяқталды';
      $('end-heading').textContent = totalTimedOut ? 'Уақыт аяқталды!' : (percent >= 80 ? 'Тамаша нәтиже!' : percent >= 50 ? 'Жақсы талпыныс!' : 'Тағы жаттығып көр!');
      $('end-ring').textContent = percent + '%';
      const c = 421;
      $('end-ring-arc').setAttribute('stroke-dashoffset', String(Math.round(c - (percent / 100) * c)));
      $('end-summary').textContent = total + ' сұрақтың ' + state.score + '-іне дұрыс жауап бердің.';
      $('end-correct').textContent = state.score + ' / ' + total;
      $('end-time').textContent = formatTime(state.elapsedSec);
      $('end-mode').textContent = TIMER_LABELS[state.timerMode] || 'Таймерсіз';
      const rmBtn = $('retry-mistakes-btn');
      const rmNote = $('end-mistakes-note');
      if (wrongQuestions.length > 0) {
        rmBtn.hidden = false;
        rmBtn.textContent = 'Қателерді қайта тапсыру (' + wrongQuestions.length + ')';
        rmNote.hidden = false;
        rmNote.textContent = 'Қате жіберілген ' + wrongQuestions.length + ' сұрақ «Статистика → Қателермен жұмыс» тізіміне сақталды.';
      } else {
        rmBtn.hidden = true;
        rmNote.hidden = true;
      }
      $('review-section').hidden = true;
      $('toggle-review-btn').textContent = 'Жауаптарды қарау';
      state.reviewFilter = 'all';
      renderReviewList();
      showView('end');
    }
    function renderReviewList() {
      document.querySelectorAll('.filter-pill').forEach(b => b.classList.toggle('active', b.dataset.filter === state.reviewFilter));
      const list = $('review-list');
      list.replaceChildren();
      const items = state.answers.filter(a => state.reviewFilter === 'wrong' ? !a.ok : state.reviewFilter === 'correct' ? a.ok : true);
      if (!items.length) { const e = document.createElement('div'); e.className = 'empty-state'; e.textContent = 'Бұл сүзгі бойынша сұрақтар жоқ.'; list.appendChild(e); return; }
      items.forEach((a, idx) => {
        const div = document.createElement('div'); div.className = 'review-item';
        const title = document.createElement('b'); title.textContent = (idx + 1) + '. ' + a.q.block + '-' + BLOCK_NOUN + ' · ' + a.q.prompt;
        const yours = document.createElement('p'); yours.className = a.ok ? 'ok' : 'no';
        yours.textContent = (a.ok ? '✓ ' : '✕ ') + (a.selected === null ? (a.timedOut ? 'Жауабың: уақыт бітті' : 'Жауабың: өткізілді') : 'Жауабың: ' + a.selected);
        const correct = document.createElement('p'); correct.textContent = 'Дұрыс жауап: ' + a.q.answers[0];
        div.append(title, yours, correct);
        list.appendChild(div);
      });
    }
    function renderStatsView() {
      const history = loadHistory();
      const rounds = history.length;
      const totalQ = history.reduce((acc, h) => acc + h.total, 0);
      const totalCorrect = history.reduce((acc, h) => acc + h.score, 0);
      $('st-rounds').textContent = String(rounds);
      $('st-avg').textContent = (totalQ > 0 ? Math.round((totalCorrect / totalQ) * 100) : 0) + '%';
      $('st-best').textContent = (rounds > 0 ? Math.max(...history.map(h => h.percent)) : 0) + '%';
      $('st-total-q').textContent = String(totalQ);
      const blockStats = {};
      BLOCK_IDS.forEach(id => { blockStats[id] = { total: 0, correct: 0 }; });
      history.forEach(h => { if (h.blockBreakdown) Object.entries(h.blockBreakdown).forEach(([b, v]) => { if (blockStats[b]) { blockStats[b].total += v.total || 0; blockStats[b].correct += v.correct || 0; } }); });
      const blockList = $('block-stats-list'); blockList.replaceChildren();
      BLOCK_IDS.forEach(b => {
        const st = blockStats[b]; const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
        const row = document.createElement('div'); row.className = 'block-row';
        const lbl = document.createElement('span'); lbl.style.fontWeight = '700'; lbl.textContent = b + '-' + BLOCK_NOUN;
        const bg = document.createElement('div'); bg.className = 'bar-bg';
        const bar = document.createElement('div'); bar.className = 'bar-val'; bar.style.width = pct + '%'; bg.appendChild(bar);
        const val = document.createElement('span'); val.style.color = 'var(--ink-muted)'; val.textContent = st.total > 0 ? pct + '% (' + st.correct + '/' + st.total + ')' : '—';
        row.append(lbl, bg, val); blockList.appendChild(row);
      });
      const histList = $('history-list'); histList.replaceChildren();
      if (!history.length) { const e = document.createElement('div'); e.className = 'empty-state'; e.textContent = 'Әзірге аяқталған тесттер жоқ. Алғашқы тестті тапсырып көр!'; histList.appendChild(e); }
      else {
        history.slice(0, 20).forEach(h => {
          const item = document.createElement('div'); item.className = 'history-item';
          const left = document.createElement('div');
          const title = document.createElement('div'); title.className = 'history-item-title';
          title.textContent = h.sessionMode === 'mistakes' ? 'Қателермен жұмыс' : (h.block === 'all' ? 'Барлық ' + BLOCK_NOUN + ' (аралас)' : h.block + '-' + BLOCK_NOUN);
          const meta = document.createElement('div'); meta.className = 'history-item-meta';
          const d = new Date(h.date); const ds = isNaN(d.getTime()) ? '' : d.toLocaleDateString('kk-KZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
          meta.textContent = ds + ' · ' + h.score + '/' + h.total + ' дұрыс · ' + formatTime(h.elapsedSec || 0);
          left.append(title, meta);
          const badge = document.createElement('span'); badge.className = 'history-badge'; badge.textContent = h.percent + '%';
          item.append(left, badge); histList.appendChild(item);
        });
      }
      const mistakes = loadMistakes();
      const mistakeQs = getMistakeQuestions(mistakes);
      const qByKey = new Map(); QUESTIONS.forEach(q => qByKey.set(getQuestionKey(q), q));
      $('stats-mistakes-actions').hidden = mistakeQs.length === 0;
      $('stats-retry-mistakes-btn').textContent = 'Қателерді қайта тапсыру (' + mistakeQs.length + ')';
      const mistakesList = $('mistakes-list'); mistakesList.replaceChildren();
      if (!mistakes.length) {
        const e = document.createElement('div'); e.className = 'empty-state'; e.textContent = 'Әзірге қате жіберілген сұрақтар жоқ. Дайындық тамаша!'; mistakesList.appendChild(e);
      } else {
        mistakes.forEach(m => {
          const fullQ = qByKey.get(m.key);
          if (!fullQ) return;
          const card = document.createElement('div'); card.className = 'mistake-item';
          const top = document.createElement('div'); top.className = 'mistake-top';
          const blk = document.createElement('span'); blk.style.fontWeight = '700'; blk.style.color = 'var(--accent)'; blk.textContent = m.block + '-' + BLOCK_NOUN;
          const cnt = document.createElement('span'); cnt.className = 'tabular'; cnt.style.fontWeight = '600'; cnt.style.color = 'var(--bad)'; cnt.textContent = m.wrongCount + ' рет қате';
          top.append(blk, cnt);
          const pr = document.createElement('div'); pr.className = 'mistake-prompt'; pr.textContent = fullQ.prompt;
          const ans = document.createElement('div'); ans.className = 'mistake-answer'; ans.textContent = 'Дұрыс жауап: ' + fullQ.answers[0];
          card.append(top, pr, ans); mistakesList.appendChild(card);
        });
      }
    }
    function openConfirmModal(title, desc, onConfirm) { $('modal-title').textContent = title; $('modal-desc').textContent = desc; modalAction = onConfirm; $('confirm-modal').hidden = false; }
    function closeConfirmModal() { $('confirm-modal').hidden = true; modalAction = null; }
    $('block-select').addEventListener('change', refreshCountChoices);
    $('start-btn').addEventListener('click', startQuiz);
    $('resume-session-btn').addEventListener('click', resumeSavedSession);
    $('discard-session-btn').addEventListener('click', () => { clearActiveSession(); updateHomeSummary(); });
    $('home-retry-mistakes-btn').addEventListener('click', startSavedMistakesQuiz);
    $('skip-btn').addEventListener('click', () => handleAnswer(null, false));
    $('reveal-btn').addEventListener('click', handleOpenReveal);
    $('open-ok-btn').addEventListener('click', () => handleSelfGrade(true));
    $('open-miss-btn').addEventListener('click', () => handleSelfGrade(false));
    $('next-btn').addEventListener('click', nextQuestion);
    $('quit-btn').addEventListener('click', () => openConfirmModal('Тесттен шығу', 'Ағымдағы ойын нәтижесі сақталмайды. Шығуды растайсыз ба?', () => { stopTimer(); clearActiveSession(); updateHomeSummary(); showView('setup'); }));
    $('retry-btn').addEventListener('click', () => { if (state.sessionMode === 'mistakes') startMistakesQuiz(state.pool.map(item => ({ block: item.block, prompt: item.prompt, answers: item.answers, isCode: item.isCode, sourceId: item.sourceId }))); else startQuiz(); });
    $('retry-mistakes-btn').addEventListener('click', () => { const wrong = state.answers.filter(a => !a.ok).map(a => a.q); startMistakesQuiz(wrong); });
    $('to-setup-btn').addEventListener('click', () => { updateHomeSummary(); showView('setup'); });
    $('to-stats-btn').addEventListener('click', () => { renderStatsView(); showView('stats'); });
    $('toggle-review-btn').addEventListener('click', () => { const s = $('review-section'); s.hidden = !s.hidden; $('toggle-review-btn').textContent = s.hidden ? 'Жауаптарды қарау' : 'Жауаптарды жасыру'; });
    document.querySelectorAll('.filter-pill').forEach(b => b.addEventListener('click', () => { state.reviewFilter = b.dataset.filter; renderReviewList(); }));
    $('nav-setup').addEventListener('click', () => { if (!$('view-quiz').hidden) openConfirmModal('Тесттен шығу', 'Ағымдағы ойын аяқталмады. Баптау бетіне ораласыз ба?', () => { stopTimer(); clearActiveSession(); updateHomeSummary(); showView('setup'); }); else { updateHomeSummary(); showView('setup'); } });
    $('nav-stats').addEventListener('click', () => { if (!$('view-quiz').hidden) openConfirmModal('Тесттен шығу', 'Ағымдағы ойын аяқталмады. Статистика бетіне өтесіз бе?', () => { stopTimer(); clearActiveSession(); renderStatsView(); showView('stats'); }); else { renderStatsView(); showView('stats'); } });
    window.addEventListener('pagehide', saveActiveSession);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveActiveSession(); });
    $('quick-stats-btn').addEventListener('click', () => { renderStatsView(); showView('stats'); });
    $('clear-stats-btn').addEventListener('click', () => openConfirmModal('Тарихты тазалау', 'Барлық сақталған тест нәтижелері мен статистика өшіріледі. Жалғастырасыз ба?', () => { saveHistory([]); updateHomeSummary(); renderStatsView(); }));
    $('stats-retry-mistakes-btn').addEventListener('click', startSavedMistakesQuiz);
    $('clear-mistakes-btn').addEventListener('click', () => openConfirmModal('Қателер тізімін тазалау', '«Қателермен жұмыс» тізіміндегі барлық сұрақтар өшіріледі. Жалғастырасыз ба?', () => { saveMistakes([]); updateHomeSummary(); renderStatsView(); }));
    $('modal-cancel').addEventListener('click', closeConfirmModal);
    $('modal-confirm').addEventListener('click', () => { if (modalAction) modalAction(); closeConfirmModal(); });
    document.addEventListener('keydown', e => {
      if (!$('confirm-modal').hidden) { if (e.key === 'Escape') closeConfirmModal(); return; }
      if ($('view-quiz').hidden) return;
      if (document.activeElement && (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT')) return;
      if (e.key >= '1' && e.key <= '5') { const b = $('q-choices').querySelectorAll('.choice')[Number(e.key) - 1]; if (b && !b.disabled) b.click(); }
      else if (e.key === 'Enter' && !$('next-btn').hidden) { e.preventDefault(); nextQuestion(); }
    });
    refreshCountChoices();
    updateHomeSummary();
  </script>
</body>
</html>`;
}

export function getOfflineExportFilename(deckId: string): string {
  if (deckId === 'filosofiya-2026') return 'filosofiya-quiz-2026.html';
  if (deckId === 'madeniettanu') return 'madeniettanu-quiz.html';
  const clean = deckId.replace(/^custom-/, '').replace(/[^a-z0-9-]+/gi, '-').replace(/^-+|-+$/g, '');
  return `${clean || 'quiz'}-offline.html`;
}

export function triggerStandaloneHtmlDownload(deckOrQuestions: QuizDeck | readonly Question[]): void {
  const isDeck = !Array.isArray(deckOrQuestions) && 'questions' in deckOrQuestions;
  const html = isDeck
    ? buildStandaloneOfflineHtml(deckOrQuestions.questions, {
        id: deckOrQuestions.id,
        title: deckOrQuestions.title,
        shortTitle: deckOrQuestions.shortTitle,
        mark: deckOrQuestions.mark,
        blockNoun: deckOrQuestions.blockNoun,
        blockLabels: deckOrQuestions.blockLabels,
      })
    : buildStandaloneOfflineHtml(deckOrQuestions as readonly Question[]);

  const filename = isDeck ? getOfflineExportFilename(deckOrQuestions.id) : 'filosofiya-quiz-2026.html';
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
