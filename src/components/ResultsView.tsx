import React, { useState } from 'react';
import { AlertCircle, BarChart3, Check, Eye, EyeOff, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import type { AnsweredItem, Question, QuizSessionMode, ReviewFilter, TimerMode } from '../types/quiz';
import {
  TIMER_SHORT_LABELS,
  filterReviewItems,
  formatTime,
  getResultHeadline,
} from '../utils/quizLogic';

interface ResultsViewProps {
  score: number;
  totalQuestions: number;
  elapsedSec: number;
  timerMode: TimerMode;
  sessionMode?: QuizSessionMode;
  blockNoun?: string;
  totalTimedOut: boolean;
  answers: readonly AnsweredItem[];
  onRetry: () => void;
  onRetryMistakes: (wrongQuestions: Question[]) => void;
  onOpenStats: () => void;
  onBackToSetup: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  score,
  totalQuestions,
  elapsedSec,
  timerMode,
  sessionMode = 'normal',
  blockNoun = 'блок',
  totalTimedOut,
  answers,
  onRetry,
  onRetryMistakes,
  onOpenStats,
  onBackToSetup,
}) => {
  const [showReview, setShowReview] = useState(false);
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const percent = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const headline = getResultHeadline(percent, totalTimedOut);
  const filteredItems = filterReviewItems(answers, filter);
  const wrongQuestions = answers.filter((a) => !a.ok).map((a) => a.question);

  // SVG circular progress ring geometry
  const size = 144;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  return (
    <section aria-label="Тест нәтижесі" className="mx-auto max-w-[760px]">
      <div className="card-elevated p-5 sm:p-7">
        <div className="text-center">
          <p className="m-0 text-[12px] font-bold tracking-[0.06em] text-[var(--accent)]">
            {sessionMode === 'mistakes' ? 'Қателермен жұмыс аяқталды' : 'Раунд аяқталды'}
          </p>
          <h1
            id="end-heading"
            className="mt-2 mb-4 text-[30px] font-extrabold tracking-[-0.04em] text-[var(--ink)] sm:text-[34px]"
          >
            {headline}
          </h1>

          <div className="relative mx-auto my-4 grid h-[144px] w-[144px] place-items-center">
            <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="#eeecfa"
                stroke="#d7d1f3"
                strokeWidth={strokeWidth}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#5448a8"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>
            <span
              id="end-ring"
              className="tabular-nums absolute text-[32px] font-extrabold text-[var(--accent)]"
            >
              {percent}%
            </span>
          </div>

          <p id="end-summary" className="m-0 text-[15px] text-[var(--ink-muted)]">
            {totalQuestions} сұрақтың {score}-іне дұрыс жауап бердің.
          </p>

          <div className="my-5.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
              <b id="end-correct" className="tabular-nums block text-[19px] font-bold text-[var(--ink)]">
                {score} / {totalQuestions}
              </b>
              <span className="text-[12px] text-[var(--ink-muted)]">дұрыс жауап</span>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
              <b id="end-time" className="tabular-nums block text-[19px] font-bold text-[var(--ink)]">
                {formatTime(elapsedSec)}
              </b>
              <span className="text-[12px] text-[var(--ink-muted)]">жұмсалған уақыт</span>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
              <b id="end-mode" className="block text-[19px] font-bold text-[var(--ink)]">
                {TIMER_SHORT_LABELS[timerMode]}
              </b>
              <span className="text-[12px] text-[var(--ink-muted)]">уақыт режимі</span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {wrongQuestions.length > 0 && (
              <button
                id="retry-mistakes-btn"
                type="button"
                onClick={() => onRetryMistakes(wrongQuestions)}
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[11px] border border-[var(--bad-border)] bg-[var(--bad-bg)] px-4 py-2.5 text-[13px] font-bold text-[var(--bad)] transition-colors hover:bg-[#ffe4e6] sm:text-[14px]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">Қателерді қайта тапсыру ({wrongQuestions.length})</span>
              </button>
            )}
            <button
              id="retry-btn"
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[11px] bg-[var(--accent)] px-4 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-[var(--accent-hover)] sm:text-[14px]"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Қайта ойнау</span>
            </button>
            <button
              id="toggle-review-btn"
              type="button"
              onClick={() => setShowReview((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[11px] bg-[#eceaf5] px-4 py-2.5 text-[13px] font-bold text-[#3c347a] transition-colors hover:bg-[#e1ddf0] sm:text-[14px]"
            >
              {showReview ? (
                <EyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{showReview ? 'Жауаптарды жасыру' : 'Жауаптарды қарау'}</span>
            </button>
            <button
              id="to-stats-btn"
              type="button"
              onClick={onOpenStats}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[11px] bg-[#eceaf5] px-4 py-2.5 text-[13px] font-bold text-[#3c347a] transition-colors hover:bg-[#e1ddf0] sm:text-[14px]"
            >
              <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Статистика</span>
            </button>
            <button
              id="to-setup-btn"
              type="button"
              onClick={onBackToSetup}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[11px] px-3.5 py-2.5 text-[13px] font-bold text-[var(--ink-muted)] transition-colors hover:bg-[#efeee9] hover:text-[var(--ink)] sm:text-[14px]"
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Баптауға оралу</span>
            </button>
          </div>
          {wrongQuestions.length > 0 && (
            <p className="mt-3 mb-0 text-[12px] text-[var(--ink-muted)]">
              Қате жіберілген {wrongQuestions.length} сұрақ «Статистика → Қателермен жұмыс» тізіміне сақталды.
            </p>
          )}
        </div>

        {showReview && (
          <div id="review-section" className="mt-7 border-t border-[var(--border)] pt-5.5">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="m-0 text-[20px] font-bold text-[var(--ink)]">Жауаптарды шолу</h2>
              <div className="flex flex-wrap gap-1 rounded-xl bg-[#eae8e1] p-1">
                {(
                  [
                    { key: 'all', label: 'Барлығы' },
                    { key: 'wrong', label: 'Тек қателер' },
                    { key: 'correct', label: 'Дұрыстары' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    data-filter={item.key}
                    onClick={() => setFilter(item.key)}
                    className={`min-h-[34px] whitespace-nowrap rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors ${
                      filter === item.key
                        ? 'bg-white text-[var(--ink)] shadow-sm'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div id="review-list">
              {filteredItems.length === 0 ? (
                <div className="py-7 text-center text-[14px] text-[var(--ink-muted)]">
                  Бұл сүзгі бойынша сұрақтар жоқ.
                </div>
              ) : (
                filteredItems.map((entry, idx) => (
                  <div key={idx} className="border-t border-[var(--border)] py-3.5 text-[14px] leading-relaxed">
                    <b className="mb-1 block font-bold text-[var(--ink)]">
                      {idx + 1}. {entry.question.block}-{blockNoun} · {entry.question.prompt}
                    </b>
                    <p
                      className={`m-0 flex items-center gap-1.5 font-semibold ${
                        entry.ok ? 'text-[var(--ok)]' : 'text-[var(--bad)]'
                      }`}
                    >
                      {entry.ok ? (
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {entry.selected === null
                          ? entry.timedOut
                            ? 'Жауабың: уақыт бітті'
                            : 'Жауабың: өткізілді'
                          : `Жауабың: ${entry.selected}`}
                      </span>
                    </p>
                    {entry.question.isCode || entry.question.answers[0]?.includes('\n') ? (
                      <pre className="mt-2 mb-0 overflow-x-auto rounded-[11px] bg-[#1e1e2e] p-3 font-mono text-[12.5px] leading-[1.5] text-[#cdd6f4]">
                        <code>{entry.question.answers[0]}</code>
                      </pre>
                    ) : (
                      <p className="mt-1 mb-0 text-[var(--ink-muted)]">
                        Дұрыс жауап: {entry.question.answers[0]}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
