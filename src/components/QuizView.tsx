import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, Check, Clock, Eye, SkipForward, X } from 'lucide-react';
import type { ActiveQuestion, QuizSessionMode, TimerMode } from '../types/quiz';
import { formatTime, getBlockLabel, getTimerSeverity, isOpenEndedQuestion } from '../utils/quizLogic';

interface QuizViewProps {
  question: ActiveQuestion;
  currentIndex: number;
  totalQuestions: number;
  score: number;
  timerMode: TimerMode;
  sessionMode?: QuizSessionMode;
  blockNoun?: string;
  blockLabels?: Record<number, string>;
  secondsLeft: number;
  locked: boolean;
  selectedChoiceIndex: number | null;
  timedOut: boolean;
  onSelectChoice: (index: number) => void;
  onSelfGrade: (ok: boolean, draftText?: string) => void;
  onSkip: () => void;
  onNext: () => void;
  onRequestQuit: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  question,
  currentIndex,
  totalQuestions,
  score,
  timerMode,
  sessionMode = 'normal',
  blockNoun = 'блок',
  blockLabels,
  secondsLeft,
  locked,
  selectedChoiceIndex,
  timedOut,
  onSelectChoice,
  onSelfGrade,
  onSkip,
  onNext,
  onRequestQuit,
}) => {
  const isOpen = isOpenEndedQuestion(question);
  const [revealedOpen, setRevealedOpen] = useState(false);
  const [scratchpad, setScratchpad] = useState('');

  useEffect(() => {
    setRevealedOpen(false);
    setScratchpad('');
  }, [currentIndex, question.prompt]);

  const progressPct = totalQuestions > 0 ? Math.round(((currentIndex + (locked ? 1 : 0)) / totalQuestions) * 100) : 0;
  const severity = getTimerSeverity(secondsLeft, timerMode);

  const selectedChoice = selectedChoiceIndex !== null ? question.choices[selectedChoiceIndex] : null;
  const isCorrect = Boolean(selectedChoice && selectedChoice.correct);

  let feedbackText = '';
  if (locked) {
    if (isCorrect) {
      feedbackText = 'Дұрыс! Жарайсың.';
    } else if (timedOut) {
      feedbackText = 'Уақыт аяқталды! Дұрыс жауап көрсетілді.';
    } else if (selectedChoiceIndex === null) {
      feedbackText = 'Өткізілді. Дұрыс жауап көрсетілді.';
    } else {
      feedbackText = 'Қате жауап. Дұрыс жауап жасыл түспен белгіленді.';
    }
  }

  const blockLabelText = getBlockLabel(question.block, blockNoun, blockLabels);

  return (
    <section aria-label="Тест сұрағы" className="mx-auto max-w-[780px]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-[14px] font-bold text-[var(--ink)]">
          <span id="hud-progress" className="tabular-nums">
            Сұрақ {currentIndex + 1} / {totalQuestions}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {timerMode !== 'none' && (
            <div
              id="hud-timer"
              aria-label={`Қалған уақыт: ${formatTime(secondsLeft)}`}
              className={`tabular-nums inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[13px] font-bold ${
                severity === 'danger'
                  ? 'border-[var(--bad-border)] bg-[var(--bad-bg)] text-[var(--bad)]'
                  : severity === 'warn'
                    ? 'border-[var(--warn-border)] bg-[var(--warn-bg)] text-[var(--warn)]'
                    : 'border-[var(--border)] bg-white text-[var(--ink)]'
              }`}
            >
              {severity === 'danger' ? (
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{formatTime(secondsLeft)}</span>
              {severity === 'danger' && <span className="text-[11px]">· Аз қалды</span>}
            </div>
          )}

          <span id="hud-score" className="tabular-nums text-[13px] font-bold text-[var(--accent)]">
            {score} {isOpen ? 'білдім' : 'ұпай'}
          </span>

          <button
            id="quit-btn"
            type="button"
            onClick={onRequestQuit}
            className="min-h-[38px] whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-bold text-[var(--ink-muted)] transition-colors hover:bg-[#efeee9] hover:text-[var(--ink)]"
          >
            Шығу
          </button>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="Ойын барысы"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPct}
        className="mb-5 h-2 overflow-hidden rounded-full bg-[#e3e1eb]"
      >
        <div
          id="progress-fill"
          className="h-full rounded-full bg-gradient-to-r from-[#5448a8] to-[#7b6fd4] transition-[width] duration-200 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="card-elevated p-5 sm:p-7">
        <div className="mb-3 flex items-center justify-between gap-2 text-[12px] font-semibold text-[var(--ink-muted)]">
          <span id="q-block-tag" className="font-bold text-[var(--accent)]">
            {sessionMode === 'mistakes' ? `Қателермен жұмыс · ${blockLabelText}` : blockLabelText}
          </span>
          <span id="q-num-tag" className="tabular-nums text-[var(--ink-soft)]">
            {question.sourceId ? `№${question.sourceId} · ` : ''}
            {currentIndex + 1} / {totalQuestions}
          </span>
        </div>

        <h2
          id="q-prompt"
          style={{ overflowWrap: 'anywhere' }}
          className="m-0 mb-5.5 text-[clamp(20px,2.8vw,26px)] leading-[1.35] font-bold tracking-[-0.02em] text-[var(--ink)]"
        >
          {question.prompt}
        </h2>

        {isOpen ? (
          <div>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[var(--ink-muted)]">
                Өз жауабыңды немесе SQL кодыңды жазып тексер (міндетті емес):
              </span>
              <textarea
                id="q-scratchpad"
                value={scratchpad}
                onChange={(e) => setScratchpad(e.target.value)}
                disabled={locked}
                placeholder={question.isCode ? 'Мысалы: SELECT ... FROM ... WHERE ...' : 'Жауабыңды ойша не осында жазып көр...'}
                className="min-h-[104px] w-full resize-y rounded-[11px] border border-[var(--border-strong)] bg-[var(--surface-2)] p-3 font-mono text-[13px] leading-[1.5] text-[var(--ink)] focus:border-[var(--accent)]"
              />
            </label>

            {!revealedOpen && !locked && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  id="skip-btn"
                  type="button"
                  onClick={onSkip}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-[11px] px-4 py-2.5 text-[14px] font-bold text-[var(--ink-muted)] transition-colors hover:bg-[#efeee9] hover:text-[var(--ink)]"
                >
                  <SkipForward className="h-4 w-4" aria-hidden="true" />
                  <span>Өткізу</span>
                </button>
                <button
                  id="reveal-answer-btn"
                  type="button"
                  onClick={() => setRevealedOpen(true)}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[11px] bg-[#eceaf5] px-5 py-2.5 text-[14px] font-bold text-[#3c347a] transition-colors hover:bg-[#e1ddf0] sm:flex-initial"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Дұрыс жауапты көрсету</span>
                </button>
              </div>
            )}

            {(revealedOpen || locked) && (
              <div
                id="q-open-answer"
                className="mt-4 rounded-[13px] border border-[var(--ok-border)] bg-[var(--ok-bg)] p-4 text-[#154d34]"
              >
                <p className="mt-0 mb-2 text-[12px] font-bold tracking-[0.04em] text-[var(--ok)] uppercase">
                  Эталон жауап
                </p>
                {question.isCode || question.answers[0]?.includes('\n') ? (
                  <pre className="m-0 overflow-x-auto rounded-[11px] bg-[#1e1e2e] p-3.5 font-mono text-[13px] leading-[1.55] text-[#cdd6f4]">
                    <code>{question.answers[0]}</code>
                  </pre>
                ) : (
                  <p className="m-0 text-[14.5px] leading-[1.6]">{question.answers[0]}</p>
                )}
              </div>
            )}

            {revealedOpen && !locked && (
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  id="mark-miss-btn"
                  type="button"
                  onClick={() => onSelfGrade(false, scratchpad)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[11px] border border-[var(--bad-border)] bg-[var(--bad-bg)] px-4 py-2.5 text-[14px] font-bold text-[var(--bad)] transition-colors hover:bg-[#ffe4e6]"
                >
                  <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Қайталау керек</span>
                </button>
                <button
                  id="mark-ok-btn"
                  type="button"
                  onClick={() => onSelfGrade(true, scratchpad)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[11px] border border-[var(--ok-border)] bg-[var(--ok-bg)] px-4 py-2.5 text-[14px] font-bold text-[var(--ok)] transition-colors hover:bg-[#d8f1e3]"
                >
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Білдім</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div id="q-choices" role="group" aria-label="Жауап нұсқалары" className="grid gap-2.5">
            {question.choices.map((choice, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const showCorrect = locked && choice.correct;
              const showWrong = locked && !choice.correct && idx === selectedChoiceIndex;

              let btnStyle = 'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[#9388d9] hover:bg-[#faf9ff]';
              let keyStyle = 'bg-[#f1eff7] text-[#5a528f]';

              if (showCorrect) {
                btnStyle = 'border-[var(--ok-border)] bg-[var(--ok-bg)] text-[var(--ok)]';
                keyStyle = 'bg-[#c8ebd8] text-[var(--ok)]';
              } else if (showWrong) {
                btnStyle = 'border-[var(--bad-border)] bg-[var(--bad-bg)] text-[var(--bad)]';
                keyStyle = 'bg-[#f5cfd3] text-[var(--bad)]';
              }

              return (
                <button
                  key={`${currentIndex}-${idx}`}
                  type="button"
                  disabled={locked}
                  onClick={() => onSelectChoice(idx)}
                  className={`flex min-h-[54px] w-full items-center gap-3.5 rounded-xl border px-3.5 py-3 text-left text-[15px] leading-[1.45] transition-colors disabled:cursor-default ${btnStyle}`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid h-[30px] w-[30px] shrink-0 place-items-center rounded-lg text-[12px] font-extrabold ${keyStyle}`}
                  >
                    {letter}
                  </span>
                  <span className="flex-1">{choice.text}</span>
                  {showCorrect && <Check className="h-4 w-4 shrink-0 text-[var(--ok)]" aria-hidden="true" />}
                  {showWrong && <X className="h-4 w-4 shrink-0 text-[var(--bad)]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}

        {locked && (
          <div
            id="q-feedback"
            aria-live="polite"
            className={`mt-4 flex items-center gap-2 rounded-[11px] border px-4 py-3 text-[14px] font-semibold leading-snug ${
              isCorrect
                ? 'border-[var(--ok-border)] bg-[var(--ok-bg)] text-[var(--ok)]'
                : 'border-[var(--bad-border)] bg-[var(--bad-bg)] text-[var(--bad)]'
            }`}
          >
            {isCorrect ? (
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedbackText}</span>
          </div>
        )}

        {(!isOpen || locked) && (
          <div className="mt-5.5 flex flex-wrap items-center justify-between gap-2.5">
            {!locked ? (
              <button
                id="skip-btn"
                type="button"
                onClick={onSkip}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[11px] px-4 py-2.5 text-[14px] font-bold text-[var(--ink-muted)] transition-colors hover:bg-[#efeee9] hover:text-[var(--ink)]"
              >
                <SkipForward className="h-4 w-4" aria-hidden="true" />
                <span>Өткізу</span>
              </button>
            ) : (
              <span className="text-[12px] text-[var(--ink-soft)]">
                Келесі сұраққа өту үшін <b>Enter</b> басыңыз
              </span>
            )}

            {locked && (
              <button
                id="next-btn"
                type="button"
                onClick={onNext}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[11px] bg-[var(--accent)] px-5 py-2.5 text-[14px] font-bold text-white transition-colors hover:bg-[var(--accent-hover)] sm:flex-initial"
              >
                <span>{currentIndex === totalQuestions - 1 ? 'Нәтижені көру' : 'Келесі'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
