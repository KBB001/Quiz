import React, { useMemo, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Search } from 'lucide-react';
import type { Question, QuizDeck } from '../types/quiz';
import { getBlockLabel } from '../utils/quizLogic';

interface StudyViewProps {
  deck: QuizDeck;
  blockIds: readonly number[];
  onBackToSetup: () => void;
}

export const StudyView: React.FC<StudyViewProps> = ({ deck, blockIds, onBackToSetup }) => {
  const [search, setSearch] = useState('');
  const [blockFilter, setBlockFilter] = useState<string>('all');
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const filteredQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deck.questions.filter((item, idx) => {
      if (blockFilter !== 'all' && item.block !== Number(blockFilter)) return false;
      if (!q) return true;
      const numStr = String(item.sourceId ?? idx + 1);
      return (
        numStr === q ||
        item.prompt.toLowerCase().includes(q) ||
        item.answers[0]?.toLowerCase().includes(q)
      );
    });
  }, [deck.questions, blockFilter, search]);

  const renderAnswerBody = (item: Question) => {
    const text = item.answers[0] ?? '';
    if (item.isCode || text.includes('\n')) {
      return (
        <pre className="m-0 overflow-x-auto rounded-[11px] bg-[#1e1e2e] p-3.5 font-mono text-[13px] leading-[1.55] text-[#cdd6f4]">
          <code>{text}</code>
        </pre>
      );
    }
    return <p className="m-0 text-[14.5px] leading-[1.6] text-[#154d34]">{text}</p>;
  };

  return (
    <section aria-label="Оқу режимі">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <button
            id="study-back-btn"
            type="button"
            onClick={onBackToSetup}
            className="mb-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-bold text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Баптауға оралу</span>
          </button>
          <p className="m-0 text-[12px] font-bold tracking-[0.06em] text-[var(--accent)]">
            {deck.title} · Барлық жауаптар базасы
          </p>
          <h1 className="mt-1 mb-0 text-[26px] font-extrabold tracking-[-0.03em] text-[var(--ink)] sm:text-[30px]">
            Барлық {deck.questions.length} сұрақ пен жауап
          </h1>
        </div>

        <button
          id="study-hide-toggle"
          type="button"
          onClick={() => {
            setHideAnswers((prev) => !prev);
            setRevealedKeys({});
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-[11px] bg-[#eceaf5] px-4 py-2 text-[13px] font-bold text-[#3c347a] transition-colors hover:bg-[#e1ddf0]"
        >
          {hideAnswers ? (
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <EyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{hideAnswers ? 'Жауапты жасыру: Қосулы' : 'Жауапты жасыру: Өшірулі'}</span>
        </button>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_240px_auto] sm:items-center">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]"
            aria-hidden="true"
          />
          <input
            id="study-search-input"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Сұрақ, термин немесе SQL (мысалы: JOIN, 3ҚФ) іздеу..."
            className="min-h-[46px] w-full rounded-[11px] border border-[var(--border-strong)] bg-white pr-3.5 pl-10 text-[14px] text-[var(--ink)] focus:border-[var(--accent)]"
          />
        </div>

        <select
          id="study-block-select"
          value={blockFilter}
          onChange={(e) => setBlockFilter(e.target.value)}
          className="min-h-[46px] w-full rounded-[11px] border border-[var(--border-strong)] bg-white px-3.5 text-[14px] text-[var(--ink)] focus:border-[var(--accent)]"
        >
          <option value="all">Барлық {deck.blockNoun} ({deck.questions.length})</option>
          {blockIds.map((bId) => (
            <option key={bId} value={String(bId)}>
              {getBlockLabel(bId, deck.blockNoun, deck.blockLabels)}
            </option>
          ))}
        </select>

        <span
          id="study-count-pill"
          className="tabular-nums inline-flex min-h-[38px] items-center justify-center rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-[12px] font-bold text-[var(--accent)]"
        >
          {filteredQuestions.length} сұрақ
        </span>
      </div>

      <div id="study-list" className="grid gap-3">
        {filteredQuestions.length === 0 ? (
          <div className="card-elevated py-10 text-center text-[14px] text-[var(--ink-muted)]">
            Сұрақ табылмады. Іздеу сөзін өзгертіп көріңіз.
          </div>
        ) : (
          filteredQuestions.map((item, idx) => {
            const key = `${item.block}-${idx}-${item.prompt.slice(0, 32)}`;
            const displayNum = item.sourceId ?? idx + 1;
            const isRevealed = !hideAnswers || Boolean(revealedKeys[key]);

            return (
              <article
                key={key}
                className="rounded-[15px] border border-[var(--border)] bg-white p-4.5 sm:p-5"
              >
                <div className="mb-2.5 flex flex-wrap items-start justify-between gap-2">
                  <h2 className="m-0 flex-1 text-[16px] leading-[1.45] font-bold text-[var(--ink)]">
                    {displayNum}. {item.prompt}
                  </h2>
                  <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent)]">
                    {getBlockLabel(item.block, deck.blockNoun, deck.blockLabels)}
                  </span>
                </div>

                {isRevealed ? (
                  <div className="rounded-[12px] border border-[var(--ok-border)] bg-[var(--ok-bg)] p-3.5">
                    {renderAnswerBody(item)}
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-[11px] border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[13px] text-[var(--ink-muted)]">
                    <span>Жауап жасырылған</span>
                    <button
                      type="button"
                      onClick={() => setRevealedKeys((prev) => ({ ...prev, [key]: true }))}
                      className="rounded-lg bg-[#eceaf5] px-3 py-1.5 text-[12px] font-bold text-[#3c347a] transition-colors hover:bg-[#e1ddf0]"
                    >
                      Көрсету
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
};
