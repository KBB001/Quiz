import React from 'react';
import type { AppView } from '../types/quiz';

interface HeaderProps {
  title: string;
  mark: string;
  activeView: AppView;
  onNavigateSetup: () => void;
  onNavigateStats: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  mark,
  activeView,
  onNavigateSetup,
  onNavigateStats,
}) => {
  const isSetupFamily =
    activeView === 'setup' || activeView === 'quiz' || activeView === 'end' || activeView === 'study';

  return (
    <header className="flex h-[68px] flex-nowrap items-center justify-between gap-2.5 border-b border-[var(--border)] sm:h-[72px] sm:gap-4">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <div
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#5448a8] to-[#7064c9] text-[17px] font-bold text-white shadow-[0_6px_16px_rgba(84,72,168,0.25)] sm:h-10 sm:w-10 sm:text-[19px]"
        >
          {mark}
        </div>
        <span className="truncate whitespace-nowrap text-[14px] font-bold tracking-tight text-[var(--ink)] sm:text-[15px]">
          {title}
        </span>
      </div>

      <nav
        aria-label="Негізгі мәзір"
        className="flex shrink-0 items-center gap-1 rounded-xl bg-[#eae8e1] p-1"
      >
        <button
          id="nav-setup"
          type="button"
          onClick={onNavigateSetup}
          className={`whitespace-nowrap shrink-0 rounded-[9px] px-2.5 py-1.5 text-[12px] font-bold transition-colors sm:px-3.5 sm:py-2 sm:text-[13px] ${
            isSetupFamily
              ? 'bg-white text-[var(--ink)] shadow-[0_2px_8px_rgba(30,30,50,0.06)]'
              : 'bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          Тест тапсыру
        </button>
        <button
          id="nav-stats"
          type="button"
          onClick={onNavigateStats}
          className={`whitespace-nowrap shrink-0 rounded-[9px] px-2.5 py-1.5 text-[12px] font-bold transition-colors sm:px-3.5 sm:py-2 sm:text-[13px] ${
            activeView === 'stats'
              ? 'bg-white text-[var(--ink)] shadow-[0_2px_8px_rgba(30,30,50,0.06)]'
              : 'bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          Статистика
        </button>
      </nav>
    </header>
  );
};
