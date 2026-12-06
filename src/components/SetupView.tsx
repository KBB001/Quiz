import React, { useRef } from 'react';
import { AlertCircle, ArrowRight, BookOpen, CheckCircle2, Download, FileUp, Trash2 } from 'lucide-react';
import type {
  BlockFilter,
  CountChoice,
  CountOptionState,
  HistoryEntry,
  QuizDeck,
  TimerMode,
} from '../types/quiz';

interface SetupViewProps {
  decks: readonly QuizDeck[];
  activeDeck: QuizDeck;
  blockIds: readonly number[];
  blockCounts: Record<number, number>;
  selectedBlock: BlockFilter;
  selectedCount: CountChoice;
  selectedTimer: TimerMode;
  countOptions: CountOptionState[];
  history: readonly HistoryEntry[];
  mistakeCount: number;
  importNotice: { ok: boolean; text: string } | null;
  onSelectDeck: (deckId: string) => void;
  onImportDeckFile: (file: File) => void;
  onRequestDeleteCustomDeck: (deckId: string) => void;
  onChangeBlock: (block: BlockFilter) => void;
  onChangeCount: (count: CountChoice) => void;
  onChangeTimer: (timer: TimerMode) => void;
  onStartQuiz: () => void;
  onRetrySavedMistakes: () => void;
  onOpenStats: () => void;
  onOpenStudy: () => void;
  onDownloadOfflineHtml: () => void;
}

export const SetupView: React.FC<SetupViewProps> = ({
  decks,
  activeDeck,
  blockIds,
  blockCounts,
  selectedBlock,
  selectedCount,
  selectedTimer,
  countOptions,
  history,
  mistakeCount,
  importNotice,
  onSelectDeck,
  onImportDeckFile,
  onRequestDeleteCustomDeck,
  onChangeBlock,
  onChangeCount,
  onChangeTimer,
  onStartQuiz,
  onRetrySavedMistakes,
  onOpenStats,
  onOpenStudy,
  onDownloadOfflineHtml,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bestPct = history.length > 0 ? Math.max(...history.map((h) => h.percent)) : null;
  const lastEntry = history.length > 0 ? history[0] : null;
  const totalQuestions = activeDeck.questions.length;
  const blockCount = blockIds.length;

  return (
    <section
      aria-label="Тестті баптау"
      className="grid grid-cols-1 items-start gap-9 lg:grid-cols-[1.05fr_0.95fr]"
    >
      <div>
        <p className="m-0 text-[12px] font-bold tracking-[0.06em] text-[var(--accent)]">
          {activeDeck.shortTitle} · Оқу тренажері
        </p>
        <h1
          style={{ textWrap: 'balance' }}
          className="mt-3 mb-4 text-[clamp(32px,4.4vw,50px)] leading-[1.16] font-bold tracking-[-0.015em] text-[var(--ink)]"
        >
          Біліміңді сынап көр.
        </h1>
        <p className="m-0 max-w-[480px] text-[16px] leading-[1.6] text-[var(--ink-muted)]">
          {blockCount} {activeDeck.blockNoun === 'тест' ? 'тесттегі' : `${activeDeck.blockNoun}тағы`} {totalQuestions} сұрақты бөлім бойынша немесе аралас күйде тапсыр.
          Уақыт шектеуін баптап, нәтижелер тарихын және қателермен жұмысты бақыла.
        </p>

        <div className="mt-7 grid grid-cols-3 gap-3">
          <div className="rounded-[14px] border border-[var(--border)] bg-white p-4">
            <b className="tabular-nums block text-[22px] font-extrabold tracking-[-0.03em] text-[var(--ink)] sm:text-[24px]">
              {totalQuestions}
            </b>
            <span className="mt-0.5 block text-[12px] text-[var(--ink-muted)]">
              барлық сұрақ
            </span>
          </div>
          <div className="rounded-[14px] border border-[var(--border)] bg-white p-4">
            <b className="tabular-nums block text-[22px] font-extrabold tracking-[-0.03em] text-[var(--ink)] sm:text-[24px]">
              {blockCount}
            </b>
            <span className="mt-0.5 block text-[12px] text-[var(--ink-muted)]">
              оқу {activeDeck.blockNoun === 'тест' ? 'тесті' : 'блогы'}
            </span>
          </div>
          <div className="rounded-[14px] border border-[var(--border)] bg-white p-4">
            <b
              id="home-best-pct"
              className="tabular-nums block text-[22px] font-extrabold tracking-[-0.03em] text-[var(--ink)] sm:text-[24px]"
            >
              {bestPct !== null ? `${bestPct}%` : '—'}
            </b>
            <span className="mt-0.5 block text-[12px] text-[var(--ink-muted)]">
              үздік нәтиже
            </span>
          </div>
        </div>

        {lastEntry && (
          <div
            id="quick-stats-bar"
            className="mt-4.5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#dcd7f5] bg-[var(--accent-soft)] px-4 py-3.5 text-[13px] text-[#413885]"
          >
            <span id="quick-stats-text" className="tabular-nums font-medium">
              Тапсырылған тест: {history.length} · Соңғысы: {lastEntry.percent}% ({lastEntry.score}/{lastEntry.total})
            </span>
            <button
              id="quick-stats-btn"
              type="button"
              onClick={onOpenStats}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-[12px] font-bold text-[var(--accent)] transition-colors hover:bg-[#f7f6fd]"
            >
              <span>Толығырақ</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {mistakeCount > 0 && (
            <button
              id="home-retry-mistakes-btn"
              type="button"
              onClick={onRetrySavedMistakes}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[11px] border border-[var(--bad-border)] bg-[var(--bad-bg)] px-4 py-2 text-[13px] font-bold text-[var(--bad)] transition-colors hover:bg-[#ffe4e6]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">Қателерді қайта тапсыру ({mistakeCount})</span>
            </button>
          )}
          <button
            id="open-study-btn"
            type="button"
            onClick={onOpenStudy}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-[11px] border border-[var(--border-strong)] bg-white px-4 py-2 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Барлық сұрақтарды оқу ({totalQuestions})</span>
          </button>
          <button
            id="download-offline-btn"
            type="button"
            onClick={onDownloadOfflineHtml}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-[11px] border border-[var(--border-strong)] bg-white px-4 py-2 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Осы пәннің офлайн HTML-ін жүктеу</span>
          </button>
        </div>
      </div>

      <div className="card-elevated p-5 sm:p-7">
        <p className="m-0 text-[12px] font-bold tracking-[0.06em] text-[var(--accent)]">
          Дайындық
        </p>
        <h2 className="mt-2 mb-1.5 text-[23px] font-bold tracking-[-0.03em] text-[var(--ink)]">
          Тестті баптау
        </h2>
        <p className="m-0 mb-5 text-[14px] leading-normal text-[var(--ink-muted)]">
          Пәнді таңда немесе басқа HTML / JSON / TXT тест файлын жүкте.
        </p>

        <div className="mb-4">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="deck-select" className="text-[13px] font-bold text-[var(--ink)]">
              Пән / тест жинағы
            </label>
            <button
              id="import-deck-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-[12px] font-bold text-[var(--accent)] transition-colors hover:bg-[#e3def8]"
            >
              <FileUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>HTML / файл қосу</span>
            </button>
            <input
              ref={fileInputRef}
              id="import-deck-input"
              type="file"
              accept=".html,.htm,.json,.txt"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportDeckFile(file);
                }
                e.currentTarget.value = '';
              }}
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              id="deck-select"
              value={activeDeck.id}
              onChange={(e) => onSelectDeck(e.target.value)}
              className="min-h-[48px] flex-1 rounded-[11px] border border-[var(--border-strong)] bg-white px-3.5 text-[14px] text-[var(--ink)] focus:border-[var(--accent)]"
            >
              {decks.map((deck) => (
                <option key={deck.id} value={deck.id}>
                  {deck.title} · {deck.questions.length} сұрақ{deck.isCustom ? ' (жүктелген)' : ''}
                </option>
              ))}
            </select>

            {activeDeck.isCustom && (
              <button
                id="delete-deck-btn"
                type="button"
                aria-label="Жүктелген жинақты өшіру"
                title="Жинақты өшіру"
                onClick={() => onRequestDeleteCustomDeck(activeDeck.id)}
                className="grid h-[48px] w-[48px] shrink-0 place-items-center rounded-[11px] border border-[var(--bad-border)] bg-[var(--bad-bg)] text-[var(--bad)] transition-colors hover:bg-[#ffe4e6]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {importNotice && (
            <div
              id="import-status"
              role="status"
              className={`mt-2 flex items-center gap-1.5 rounded-[10px] border px-3 py-2 text-[12px] font-semibold ${
                importNotice.ok
                  ? 'border-[var(--ok-border)] bg-[var(--ok-bg)] text-[var(--ok)]'
                  : 'border-[var(--bad-border)] bg-[var(--bad-bg)] text-[var(--bad)]'
              }`}
            >
              {importNotice.ok ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{importNotice.text}</span>
            </div>
          )}
        </div>

        <label className="mb-4 block">
          <span className="mb-1.5 block text-[13px] font-bold text-[var(--ink)]">
            Тестті таңдау
          </span>
          <select
            id="block-select"
            value={selectedBlock}
            onChange={(e) => onChangeBlock(e.target.value)}
            className="min-h-[48px] w-full rounded-[11px] border border-[var(--border-strong)] bg-white px-3.5 text-[14px] text-[var(--ink)] focus:border-[var(--accent)]"
          >
            <option value="all">
              Барлық {activeDeck.blockNoun} · {totalQuestions} сұрақ
            </option>
            {blockIds.map((id) => (
              <option key={id} value={String(id)}>
                {activeDeck.blockLabels?.[id] ?? `${id}-${activeDeck.blockNoun}`} · {blockCounts[id] ?? 0} сұрақ
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <label className="mb-4 block sm:mb-0">
            <span className="mb-1.5 block text-[13px] font-bold text-[var(--ink)]">
              Сұрақ саны
            </span>
            <select
              id="count-select"
              value={selectedCount}
              onChange={(e) => onChangeCount(e.target.value as CountChoice)}
              className="min-h-[48px] w-full rounded-[11px] border border-[var(--border-strong)] bg-white px-3.5 text-[14px] text-[var(--ink)] focus:border-[var(--accent)]"
            >
              {countOptions.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="mb-4 block sm:mb-0">
            <span className="mb-1.5 block text-[13px] font-bold text-[var(--ink)]">
              Уақыт шектеуі
            </span>
            <select
              id="timer-select"
              value={selectedTimer}
              onChange={(e) => onChangeTimer(e.target.value as TimerMode)}
              className="min-h-[48px] w-full rounded-[11px] border border-[var(--border-strong)] bg-white px-3.5 text-[14px] text-[var(--ink)] focus:border-[var(--accent)]"
            >
              <option value="none">Таймерсіз (еркін)</option>
              <option value="q30">Әр сұраққа 30 сек</option>
              <option value="q45">Әр сұраққа 45 сек</option>
              <option value="t5">Жалпы 5 минут</option>
              <option value="t10">Жалпы 10 минут</option>
              <option value="t20">Жалпы 20 минут</option>
            </select>
          </label>
        </div>

        <button
          id="start-btn"
          type="button"
          onClick={onStartQuiz}
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[11px] bg-[var(--accent)] px-5 py-3 text-[14px] font-bold text-white transition-colors hover:bg-[var(--accent-hover)] active:translate-y-[1px]"
        >
          <span>Ойынды бастау</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="mt-4.5 rounded-[11px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3 text-[12px] leading-relaxed text-[var(--ink-muted)]">
          <b>Кеңес:</b> Кез келген <code>.html</code>, <code>.json</code> немесе <code>.txt</code> тест файлын қосып,
          таймер, статистика және «Қателермен жұмыс» режимін қолдана аласыз, сондай-ақ жаңартылған офлайн HTML жүктей аласыз.
        </div>
      </div>
    </section>
  );
};
