import React from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import type { HistoryEntry, MistakeRecord, Question } from '../types/quiz';
import {
  computeHistoryStats,
  formatTime,
  getBlockLabel,
  getMistakeQuestions,
  getQuestionKey,
} from '../utils/quizLogic';

interface StatsViewProps {
  deckTitle: string;
  blockNoun: string;
  blockIds: readonly number[];
  history: readonly HistoryEntry[];
  mistakes: readonly MistakeRecord[];
  allQuestions: readonly Question[];
  onRetryMistakes: (questions: Question[]) => void;
  onRequestClear: () => void;
  onRequestClearMistakes: () => void;
}

export const StatsView: React.FC<StatsViewProps> = ({
  deckTitle,
  blockNoun,
  blockIds,
  history,
  mistakes,
  allQuestions,
  onRetryMistakes,
  onRequestClear,
  onRequestClearMistakes,
}) => {
  const stats = computeHistoryStats(history, blockIds);
  const mistakeQuestions = getMistakeQuestions(mistakes, allQuestions);
  const questionByKey = new Map(allQuestions.map((q) => [getQuestionKey(q), q]));

  return (
    <section aria-label="Статистика және нәтижелер тарихы">
      <div className="mb-5.5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="m-0 text-[12px] font-bold tracking-[0.06em] text-[var(--accent)]">
            {deckTitle} · Оқу үлгерімі
          </p>
          <h1 className="mt-1.5 mb-0 text-[28px] font-extrabold tracking-[-0.03em] text-[var(--ink)] sm:text-[30px]">
            Статистика және нәтижелер тарихы
          </h1>
        </div>
        <button
          id="clear-stats-btn"
          type="button"
          onClick={onRequestClear}
          disabled={history.length === 0}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-[11px] border border-[var(--bad-border)] bg-[var(--bad-bg)] px-3.5 py-2 text-[13px] font-bold text-[var(--bad)] transition-colors hover:bg-[#ffe4e6] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>Тарихты тазалау</span>
        </button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-[15px] border border-[var(--border)] bg-white p-4.5">
          <b id="st-rounds" className="tabular-nums block text-[26px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
            {stats.rounds}
          </b>
          <span className="mt-1 block text-[12px] text-[var(--ink-muted)]">тапсырылған тест</span>
        </div>
        <div className="rounded-[15px] border border-[var(--border)] bg-white p-4.5">
          <b id="st-avg" className="tabular-nums block text-[26px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
            {stats.averagePercent}%
          </b>
          <span className="mt-1 block text-[12px] text-[var(--ink-muted)]">орташа нәтиже</span>
        </div>
        <div className="rounded-[15px] border border-[var(--border)] bg-white p-4.5">
          <b id="st-best" className="tabular-nums block text-[26px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
            {stats.bestPercent}%
          </b>
          <span className="mt-1 block text-[12px] text-[var(--ink-muted)]">ең үздік нәтиже</span>
        </div>
        <div className="rounded-[15px] border border-[var(--border)] bg-white p-4.5">
          <b id="st-total-q" className="tabular-nums block text-[26px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
            {stats.totalQuestions}
          </b>
          <span className="mt-1 block text-[12px] text-[var(--ink-muted)]">жауап берілген сұрақ</span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr]">
        <div className="card-elevated p-5 sm:p-7">
          <h2 className="mt-0 mb-1.5 text-[19px] font-bold text-[var(--ink)]">
            Тесттер бойынша үлгерім
          </h2>
          <p className="m-0 mb-4 text-[14px] text-[var(--ink-muted)]">
            Әр {blockNoun} бойынша дұрыс жауап үлесі ({blockIds[0] ?? 1}–{blockIds[blockIds.length - 1] ?? 1})
          </p>

          <div id="block-stats-list" className="grid gap-3">
            {stats.perBlock.map((st) => (
              <div key={st.block} className="grid grid-cols-[72px_1fr_auto] items-center gap-3 text-[13px]">
                <span className="font-bold text-[var(--ink)]">
                  {st.block}-{blockNoun}
                </span>
                <div className="h-2 overflow-hidden rounded-full bg-[#eceaf3]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
                    style={{ width: `${st.percent}%` }}
                  />
                </div>
                <span className="tabular-nums text-[var(--ink-muted)]">
                  {st.total > 0 ? `${st.percent}% (${st.correct}/${st.total})` : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-elevated p-5 sm:p-7">
          <h2 className="mt-0 mb-1.5 text-[19px] font-bold text-[var(--ink)]">
            Соңғы нәтижелер
          </h2>
          <p className="m-0 mb-4 text-[14px] text-[var(--ink-muted)]">
            Аяқталған ойындар тізімі
          </p>

          <div id="history-list" className="grid gap-2.5">
            {history.length === 0 ? (
              <div className="py-7 text-center text-[14px] text-[var(--ink-muted)]">
                Әзірге аяқталған тесттер жоқ. Алғашқы тестті тапсырып көр!
              </div>
            ) : (
              history.slice(0, 20).map((item) => {
                const d = new Date(item.date);
                const dateStr = Number.isNaN(d.getTime())
                  ? ''
                  : d.toLocaleDateString('kk-KZ', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3"
                  >
                    <div>
                      <div className="text-[14px] font-bold text-[var(--ink)]">
                        {item.sessionMode === 'mistakes'
                          ? 'Қателермен жұмыс'
                          : getBlockLabel(item.block, blockNoun)}
                      </div>
                      <div className="tabular-nums mt-0.5 text-[12px] text-[var(--ink-muted)]">
                        {dateStr} · {item.score}/{item.total} дұрыс · {formatTime(item.elapsedSec || 0)}
                      </div>
                    </div>
                    <span className="tabular-nums whitespace-nowrap text-[16px] font-extrabold text-[var(--accent)]">
                      {item.percent}%
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Mistakes Work Section */}
      <div className="card-elevated mt-5 p-5 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="m-0 flex items-center gap-2 text-[19px] font-bold text-[var(--ink)]">
              <AlertCircle className="h-5 w-5 text-[var(--bad)]" aria-hidden="true" />
              <span>Қателермен жұмыс</span>
            </h2>
            <p className="mt-1 mb-0 text-[14px] text-[var(--ink-muted)]">
              Қате жіберілген сұрақтар осында сақталады. Дұрыс жауап бергенде тізімнен автоматты түрде алынады.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mistakeQuestions.length > 0 && (
              <>
                <button
                  id="stats-retry-mistakes-btn"
                  type="button"
                  onClick={() => onRetryMistakes(mistakeQuestions)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-[11px] bg-[var(--accent)] px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">Қателерді қайта тапсыру ({mistakeQuestions.length})</span>
                </button>
                <button
                  id="clear-mistakes-btn"
                  type="button"
                  onClick={onRequestClearMistakes}
                  className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-[11px] border border-[var(--border-strong)] bg-white px-3.5 py-2 text-[13px] font-bold text-[var(--ink-muted)] transition-colors hover:border-[var(--bad-border)] hover:text-[var(--bad)]"
                >
                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Тізімді тазалау</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div id="mistakes-list" className="grid gap-2.5">
          {mistakes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-7 text-center text-[14px] text-[var(--ink-muted)]">
              <CheckCircle2 className="h-6 w-6 text-[var(--ok)]" aria-hidden="true" />
              <span>Әзірге қате жіберілген сұрақтар жоқ. Дайындық тамаша!</span>
            </div>
          ) : (
            mistakes.map((m) => {
              const fullQ = questionByKey.get(m.key);
              if (!fullQ) return null;
              return (
                <div
                  key={m.key}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3"
                >
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <span className="font-bold text-[var(--accent)]">
                      {m.block}-{blockNoun}
                    </span>
                    <span className="tabular-nums font-semibold text-[var(--bad)]">
                      {m.wrongCount} рет қате
                    </span>
                  </div>
                  <div className="text-[14px] font-bold text-[var(--ink)]">{fullQ.prompt}</div>
                  {fullQ.isCode || fullQ.answers[0]?.includes('\n') ? (
                    <pre className="mt-2 mb-0 overflow-x-auto rounded-[10px] bg-[#1e1e2e] p-3 font-mono text-[12px] leading-[1.5] text-[#cdd6f4]">
                      <code>{fullQ.answers[0]}</code>
                    </pre>
                  ) : (
                    <div className="mt-1 text-[13px] font-medium text-[var(--ok)]">
                      Дұрыс жауап: {fullQ.answers[0]}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
