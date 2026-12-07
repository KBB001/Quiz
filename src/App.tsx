import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BUILT_IN_DECKS, DEFAULT_DECK_ID } from './data/decks';
import { ConfirmModal } from './components/ConfirmModal';
import { Header } from './components/Header';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { SetupView } from './components/SetupView';
import { StatsView } from './components/StatsView';
import { StudyView } from './components/StudyView';
import type {
  ActiveQuestion,
  ActiveQuizSession,
  AnsweredItem,
  AppView,
  BlockFilter,
  CountChoice,
  HistoryEntry,
  MistakeRecord,
  Question,
  QuizDeck,
  QuizSessionMode,
  TimerMode,
} from './types/quiz';
import { triggerStandaloneHtmlDownload } from './utils/offlineHtmlExporter';
import { parseQuizFileContent, readSmartQuizFileText } from './utils/quizImporter';
import {
  buildQuizPool,
  buildQuizPoolFromQuestions,
  clearActiveQuizSession,
  computeBlockBreakdown,
  filterByDeck,
  getAvailableCountOptions,
  getMistakeQuestions,
  getQuestionsForBlock,
  getTimerDurationSeconds,
  getUniqueBlockIds,
  isOpenEndedQuestion,
  loadActiveDeckId,
  loadActiveQuizSession,
  loadCustomDecks,
  loadHistory,
  loadMistakes,
  mergeMistakes,
  resolveValidCountChoice,
  saveActiveDeckId,
  saveActiveQuizSession,
  saveCustomDecks,
  saveHistory,
  saveMistakes,
} from './utils/quizLogic';

type PendingModal =
  | { kind: 'quit-to-setup' }
  | { kind: 'quit-to-stats' }
  | { kind: 'clear-history' }
  | { kind: 'clear-mistakes' }
  | { kind: 'delete-deck'; deckId: string }
  | null;

export default function App() {
  const [customDecks, setCustomDecks] = useState<QuizDeck[]>(() => loadCustomDecks());
  const allDecks = useMemo(() => [...BUILT_IN_DECKS, ...customDecks], [customDecks]);

  const [activeDeckId, setActiveDeckId] = useState<string>(() => {
    const saved = loadActiveDeckId();
    const valid = [...BUILT_IN_DECKS, ...loadCustomDecks()].some((d) => d.id === saved);
    return valid ? saved : DEFAULT_DECK_ID;
  });

  const activeDeck = useMemo(
    () => allDecks.find((d) => d.id === activeDeckId) ?? BUILT_IN_DECKS[0],
    [allDecks, activeDeckId]
  );

  const [view, setView] = useState<AppView>('setup');
  const [selectedBlock, setSelectedBlock] = useState<BlockFilter>('all');
  const [selectedCount, setSelectedCount] = useState<CountChoice>('20');
  const [selectedTimer, setSelectedTimer] = useState<TimerMode>('q30');
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [mistakes, setMistakes] = useState<MistakeRecord[]>(() => loadMistakes());
  const [importNotice, setImportNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Active quiz state
  const [pool, setPool] = useState<ActiveQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<AnsweredItem[]>([]);
  const [locked, setLocked] = useState(false);
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState<number | null>(null);
  const [currentTimedOut, setCurrentTimedOut] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [totalTimedOut, setTotalTimedOut] = useState(false);
  const [activeSessionMode, setActiveSessionMode] = useState<QuizSessionMode>('normal');
  const [savedSession, setSavedSession] = useState<ActiveQuizSession | null>(() => loadActiveQuizSession());

  const [pendingModal, setPendingModal] = useState<PendingModal>(null);

  const startedAtRef = useRef<number>(0);
  const elapsedBaseRef = useRef<number>(0);
  const secondsLeftRef = useRef<number>(0);
  const activeBlockRef = useRef<BlockFilter>('all');
  const activeTimerRef = useRef<TimerMode>('q30');
  const activeSessionModeRef = useRef<QuizSessionMode>('normal');
  const activeDeckIdRef = useRef<string>(activeDeck.id);

  secondsLeftRef.current = secondsLeft;

  // Keep page <title> synced with the active subject deck
  useEffect(() => {
    document.title = `${activeDeck.title} — Оқу тренажері`;
  }, [activeDeck.title]);

  const deckBlockIds = useMemo(
    () => getUniqueBlockIds(activeDeck.questions),
    [activeDeck.questions]
  );

  const blockCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const id of deckBlockIds) {
      counts[id] = getQuestionsForBlock(activeDeck.questions, String(id)).length;
    }
    return counts;
  }, [activeDeck.questions, deckBlockIds]);

  const { options: countOptions } = useMemo(
    () => getAvailableCountOptions(activeDeck.questions, selectedBlock),
    [activeDeck.questions, selectedBlock]
  );

  const deckHistory = useMemo(
    () => filterByDeck(history, activeDeck.id),
    [history, activeDeck.id]
  );

  const deckMistakes = useMemo(
    () => filterByDeck(mistakes, activeDeck.id),
    [mistakes, activeDeck.id]
  );

  const handleSelectDeck = useCallback(
    (deckId: string) => {
      const target = allDecks.find((d) => d.id === deckId);
      if (!target) return;
      setActiveDeckId(deckId);
      saveActiveDeckId(deckId);
      setSelectedBlock('all');
      setSelectedCount((prev) => resolveValidCountChoice(target.questions, 'all', prev));
      setImportNotice(null);
    },
    [allDecks]
  );

  const handleImportDeckFile = useCallback(async (file: File) => {
    try {
      const text = await readSmartQuizFileText(file);
      const parsedDeck = parseQuizFileContent(text, file.name);
      setCustomDecks((prev) => {
        const filtered = prev.filter((d) => d.id !== parsedDeck.id);
        const next = [parsedDeck, ...filtered];
        saveCustomDecks(next);
        return next;
      });
      setActiveDeckId(parsedDeck.id);
      saveActiveDeckId(parsedDeck.id);
      setSelectedBlock('all');
      setSelectedCount((prev) => resolveValidCountChoice(parsedDeck.questions, 'all', prev));
      const blocksCount = getUniqueBlockIds(parsedDeck.questions).length;
      setImportNotice({
        ok: true,
        text: `«${parsedDeck.title}» сәтті қосылды (${parsedDeck.questions.length} сұрақ, ${blocksCount} ${parsedDeck.blockNoun}).`,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Файлды оқу кезінде қате шықты. HTML, JSON немесе TXT форматын тексеріңіз.';
      setImportNotice({ ok: false, text: message });
    }
  }, []);

  const handleBlockChange = useCallback(
    (block: BlockFilter) => {
      setSelectedBlock(block);
      setSelectedCount((prev) => resolveValidCountChoice(activeDeck.questions, block, prev));
    },
    [activeDeck.questions]
  );

  const getElapsedSecondsNow = useCallback(() => {
    const activeSec =
      startedAtRef.current > 0 ? Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)) : 0;
    return elapsedBaseRef.current + activeSec;
  }, []);

  const persistSessionSnapshot = useCallback(
    (overrides: {
      deckId?: string;
      block?: BlockFilter;
      timerMode?: TimerMode;
      sessionMode?: QuizSessionMode;
      pool?: ActiveQuestion[];
      currentIndex?: number;
      score?: number;
      answers?: AnsweredItem[];
      locked?: boolean;
      selectedChoiceIndex?: number | null;
      currentTimedOut?: boolean;
      secondsLeft?: number;
      elapsedSecBeforeSave?: number;
    }) => {
      const nextPool = overrides.pool ?? pool;
      if (nextPool.length === 0) return;
      const snapshot: ActiveQuizSession = {
        deckId: overrides.deckId ?? activeDeckIdRef.current,
        block: overrides.block ?? activeBlockRef.current,
        timerMode: overrides.timerMode ?? activeTimerRef.current,
        sessionMode: overrides.sessionMode ?? activeSessionModeRef.current,
        pool: nextPool,
        currentIndex: overrides.currentIndex ?? currentIndex,
        score: overrides.score ?? score,
        answers: overrides.answers ?? answers,
        locked: overrides.locked ?? locked,
        selectedChoiceIndex:
          overrides.selectedChoiceIndex !== undefined ? overrides.selectedChoiceIndex : selectedChoiceIndex,
        currentTimedOut: overrides.currentTimedOut ?? currentTimedOut,
        secondsLeft: overrides.secondsLeft ?? secondsLeftRef.current,
        elapsedSecBeforeSave: overrides.elapsedSecBeforeSave ?? getElapsedSecondsNow(),
        savedAt: new Date().toISOString(),
      };
      saveActiveQuizSession(snapshot);
      setSavedSession(snapshot);
    },
    [pool, currentIndex, score, answers, locked, selectedChoiceIndex, currentTimedOut, getElapsedSecondsNow]
  );

  const clearSavedSessionState = useCallback(() => {
    clearActiveQuizSession();
    setSavedSession(null);
  }, []);

  const finalizeQuiz = useCallback(
    (
      finalAnswers: AnsweredItem[],
      finalScore: number,
      didTotalTimeout: boolean,
      currentPool: ActiveQuestion[]
    ) => {
      const durationSec = Math.max(1, getElapsedSecondsNow());
      let completedAnswers = finalAnswers;

      if (didTotalTimeout && finalAnswers.length < currentPool.length) {
        const remaining: AnsweredItem[] = currentPool.slice(finalAnswers.length).map((q) => ({
          question: q,
          selected: null,
          timedOut: true,
          ok: false,
        }));
        completedAnswers = [...finalAnswers, ...remaining];
      }

      const deckId = activeDeckIdRef.current;
      const total = currentPool.length;
      const percent = total > 0 ? Math.round((finalScore / total) * 100) : 0;
      const entry: HistoryEntry = {
        id: Date.now(),
        deckId,
        date: new Date().toISOString(),
        block: activeBlockRef.current,
        score: finalScore,
        total,
        percent,
        elapsedSec: durationSec,
        timerMode: activeTimerRef.current,
        sessionMode: activeSessionModeRef.current,
        blockBreakdown: computeBlockBreakdown(completedAnswers),
      };

      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 120);
        saveHistory(next);
        return next;
      });
      setMistakes((prev) => {
        const otherDecks = prev.filter((m) => (m.deckId || DEFAULT_DECK_ID) !== deckId);
        const currentDeckPrev = filterByDeck(prev, deckId);
        const updatedDeckMistakes = mergeMistakes(
          currentDeckPrev,
          completedAnswers,
          new Date().toISOString(),
          deckId
        );
        const next = [...updatedDeckMistakes, ...otherDecks];
        saveMistakes(next);
        return next;
      });
      clearSavedSessionState();
      setAnswers(completedAnswers);
      setElapsedSec(durationSec);
      setTotalTimedOut(didTotalTimeout);
      setView('end');
      window.scrollTo(0, 0);
    },
    [clearSavedSessionState, getElapsedSecondsNow]
  );

  const launchPool = useCallback(
    (
      newPool: ActiveQuestion[],
      block: BlockFilter,
      timer: TimerMode,
      mode: QuizSessionMode,
      deckId: string
    ) => {
      const initialSec = getTimerDurationSeconds(timer);
      activeBlockRef.current = block;
      activeTimerRef.current = timer;
      activeSessionModeRef.current = mode;
      activeDeckIdRef.current = deckId;
      elapsedBaseRef.current = 0;
      startedAtRef.current = Date.now();
      secondsLeftRef.current = initialSec;

      setActiveSessionMode(mode);
      setPool(newPool);
      setCurrentIndex(0);
      setScore(0);
      setAnswers([]);
      setLocked(false);
      setSelectedChoiceIndex(null);
      setCurrentTimedOut(false);
      setTotalTimedOut(false);
      setSecondsLeft(initialSec);
      persistSessionSnapshot({
        deckId,
        block,
        timerMode: timer,
        sessionMode: mode,
        pool: newPool,
        currentIndex: 0,
        score: 0,
        answers: [],
        locked: false,
        selectedChoiceIndex: null,
        currentTimedOut: false,
        secondsLeft: initialSec,
        elapsedSecBeforeSave: 0,
      });
      setView('quiz');
      window.scrollTo(0, 0);
    },
    [persistSessionSnapshot]
  );

  const resumeSavedSession = useCallback(() => {
    const targetSession = savedSession ?? loadActiveQuizSession();
    if (!targetSession || targetSession.pool.length === 0) return;

    const matchingDeck = allDecks.find((d) => d.id === targetSession.deckId);
    if (matchingDeck) {
      setActiveDeckId(matchingDeck.id);
      saveActiveDeckId(matchingDeck.id);
    }

    const restoredSeconds =
      targetSession.timerMode !== 'none' && !targetSession.locked && targetSession.secondsLeft <= 0
        ? 1
        : targetSession.secondsLeft;

    activeBlockRef.current = targetSession.block;
    activeTimerRef.current = targetSession.timerMode;
    activeSessionModeRef.current = targetSession.sessionMode;
    activeDeckIdRef.current = targetSession.deckId;
    elapsedBaseRef.current = targetSession.elapsedSecBeforeSave || 0;
    startedAtRef.current = Date.now();
    secondsLeftRef.current = restoredSeconds;

    setActiveSessionMode(targetSession.sessionMode);
    setPool(targetSession.pool);
    setCurrentIndex(targetSession.currentIndex);
    setScore(targetSession.score);
    setAnswers(targetSession.answers);
    setLocked(targetSession.locked);
    setSelectedChoiceIndex(targetSession.selectedChoiceIndex);
    setCurrentTimedOut(targetSession.currentTimedOut);
    setTotalTimedOut(false);
    setSecondsLeft(restoredSeconds);
    setView('quiz');
    window.scrollTo(0, 0);
  }, [savedSession, allDecks]);

  const startQuiz = useCallback(() => {
    const newPool = buildQuizPool(activeDeck.questions, selectedBlock, selectedCount);
    launchPool(newPool, selectedBlock, selectedTimer, 'normal', activeDeck.id);
  }, [activeDeck.questions, activeDeck.id, selectedBlock, selectedCount, selectedTimer, launchPool]);

  const startMistakesQuiz = useCallback(
    (customQuestions: Question[]) => {
      if (customQuestions.length === 0) return;
      const newPool = buildQuizPoolFromQuestions(customQuestions);
      launchPool(newPool, 'all', 'none', 'mistakes', activeDeck.id);
    },
    [activeDeck.id, launchPool]
  );

  const startSavedMistakesQuiz = useCallback(() => {
    const savedQuestions = getMistakeQuestions(deckMistakes, activeDeck.questions);
    startMistakesQuiz(savedQuestions);
  }, [deckMistakes, activeDeck.questions, startMistakesQuiz]);

  // Optional ?autostart=1 support
  const autostartRanRef = useRef(false);
  useEffect(() => {
    if (autostartRanRef.current) return;
    autostartRanRef.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      startQuiz();
    }
  }, [startQuiz]);

  const submitAnswer = useCallback(
    (choiceIdx: number | null, timedOutFlag: boolean) => {
      if (locked || pool.length === 0) return;
      const q = pool[currentIndex];
      const chosen = choiceIdx !== null ? q.choices[choiceIdx] : null;
      const ok = Boolean(chosen && chosen.correct);
      const nextScore = ok ? score + 1 : score;
      const nextAnswers: AnsweredItem[] = [
        ...answers,
        {
          question: q,
          selected: chosen ? chosen.text : null,
          timedOut: timedOutFlag,
          ok,
        },
      ];

      setLocked(true);
      setSelectedChoiceIndex(choiceIdx);
      setCurrentTimedOut(timedOutFlag);
      if (ok) {
        setScore(nextScore);
      }
      setAnswers(nextAnswers);
      persistSessionSnapshot({
        score: nextScore,
        answers: nextAnswers,
        locked: true,
        selectedChoiceIndex: choiceIdx,
        currentTimedOut: timedOutFlag,
        secondsLeft: secondsLeftRef.current,
      });
    },
    [locked, pool, currentIndex, score, answers, persistSessionSnapshot]
  );

  const submitSelfGrade = useCallback(
    (ok: boolean, draftText?: string) => {
      if (locked || pool.length === 0) return;
      const q = pool[currentIndex];
      const nextScore = ok ? score + 1 : score;
      const trimmedDraft = draftText?.trim();
      const nextAnswers: AnsweredItem[] = [
        ...answers,
        {
          question: q,
          selected: trimmedDraft ? trimmedDraft : ok ? 'Білдім' : 'Қайталау керек',
          timedOut: false,
          ok,
        },
      ];
      if (ok) {
        setScore(nextScore);
      }
      const nextIdx = currentIndex + 1;
      if (nextIdx >= pool.length) {
        finalizeQuiz(nextAnswers, nextScore, false, pool);
      } else {
        const nextSeconds = activeTimerRef.current.startsWith('q')
          ? getTimerDurationSeconds(activeTimerRef.current)
          : secondsLeftRef.current;
        secondsLeftRef.current = nextSeconds;
        setAnswers(nextAnswers);
        setCurrentIndex(nextIdx);
        setLocked(false);
        setSelectedChoiceIndex(null);
        setCurrentTimedOut(false);
        if (activeTimerRef.current.startsWith('q')) {
          setSecondsLeft(nextSeconds);
        }
        persistSessionSnapshot({
          currentIndex: nextIdx,
          score: nextScore,
          answers: nextAnswers,
          locked: false,
          selectedChoiceIndex: null,
          currentTimedOut: false,
          secondsLeft: nextSeconds,
        });
      }
    },
    [locked, pool, currentIndex, score, answers, finalizeQuiz, persistSessionSnapshot]
  );

  const handleNext = useCallback(() => {
    if (!locked) return;
    const nextIdx = currentIndex + 1;
    if (nextIdx >= pool.length) {
      finalizeQuiz(answers, score, false, pool);
    } else {
      const nextSeconds = activeTimerRef.current.startsWith('q')
        ? getTimerDurationSeconds(activeTimerRef.current)
        : secondsLeftRef.current;
      secondsLeftRef.current = nextSeconds;
      setCurrentIndex(nextIdx);
      setLocked(false);
      setSelectedChoiceIndex(null);
      setCurrentTimedOut(false);
      if (activeTimerRef.current.startsWith('q')) {
        setSecondsLeft(nextSeconds);
      }
      persistSessionSnapshot({
        currentIndex: nextIdx,
        locked: false,
        selectedChoiceIndex: null,
        currentTimedOut: false,
        secondsLeft: nextSeconds,
      });
    }
  }, [locked, currentIndex, pool, answers, score, finalizeQuiz, persistSessionSnapshot]);

  // Flush exact timer countdown on tab close / reload / hide during active quiz
  useEffect(() => {
    if (view !== 'quiz' || pool.length === 0) return;
    const flushProgress = () => {
      persistSessionSnapshot({ secondsLeft: secondsLeftRef.current });
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushProgress();
      }
    };
    window.addEventListener('pagehide', flushProgress);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushProgress);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [view, pool.length, persistSessionSnapshot]);

  // Countdown timer loop
  useEffect(() => {
    if (view !== 'quiz') return;
    const mode = activeTimerRef.current;
    if (mode === 'none') return;
    if (mode.startsWith('q') && locked) return;

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [view, locked, currentIndex]);

  // Trigger timeout effect when secondsLeft hits 0
  useEffect(() => {
    if (view !== 'quiz') return;
    const mode = activeTimerRef.current;
    if (mode === 'none' || secondsLeft > 0) return;

    if (mode.startsWith('q') && !locked) {
      submitAnswer(null, true);
    } else if (mode.startsWith('t')) {
      finalizeQuiz(answers, score, true, pool);
    }
  }, [view, secondsLeft, locked, submitAnswer, finalizeQuiz, answers, score, pool]);

  // Keyboard shortcuts during quiz (1-5 to answer MCQ, Enter to advance when locked)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (view !== 'quiz' || pendingModal !== null) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      const currentQ = pool[currentIndex];
      if (!currentQ) return;
      if (e.key >= '1' && e.key <= '5' && !isOpenEndedQuestion(currentQ)) {
        const idx = Number(e.key) - 1;
        if (!locked && idx < currentQ.choices.length) {
          e.preventDefault();
          submitAnswer(idx, false);
        }
      } else if (e.key === 'Enter' && locked) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, pendingModal, pool, currentIndex, locked, submitAnswer, handleNext]);

  const handleNavigateSetup = useCallback(() => {
    if (view === 'quiz') {
      setPendingModal({ kind: 'quit-to-setup' });
    } else {
      setView('setup');
      window.scrollTo(0, 0);
    }
  }, [view]);

  const handleNavigateStats = useCallback(() => {
    if (view === 'quiz') {
      setPendingModal({ kind: 'quit-to-stats' });
    } else {
      setView('stats');
      window.scrollTo(0, 0);
    }
  }, [view]);

  const handleConfirmModal = useCallback(() => {
    if (!pendingModal) return;
    if (pendingModal.kind === 'quit-to-setup') {
      clearSavedSessionState();
      setView('setup');
      window.scrollTo(0, 0);
    } else if (pendingModal.kind === 'quit-to-stats') {
      clearSavedSessionState();
      setView('stats');
      window.scrollTo(0, 0);
    } else if (pendingModal.kind === 'clear-history') {
      setHistory((prev) => {
        const next = prev.filter((h) => (h.deckId || DEFAULT_DECK_ID) !== activeDeck.id);
        saveHistory(next);
        return next;
      });
    } else if (pendingModal.kind === 'clear-mistakes') {
      setMistakes((prev) => {
        const next = prev.filter((m) => (m.deckId || DEFAULT_DECK_ID) !== activeDeck.id);
        saveMistakes(next);
        return next;
      });
    } else if (pendingModal.kind === 'delete-deck') {
      const targetId = pendingModal.deckId;
      if (savedSession?.deckId === targetId) {
        clearSavedSessionState();
      }
      setCustomDecks((prev) => {
        const next = prev.filter((d) => d.id !== targetId);
        saveCustomDecks(next);
        return next;
      });
      setActiveDeckId(DEFAULT_DECK_ID);
      saveActiveDeckId(DEFAULT_DECK_ID);
      setSelectedBlock('all');
      setSelectedCount((prev) => resolveValidCountChoice(BUILT_IN_DECKS[0].questions, 'all', prev));
      setImportNotice(null);
    }
    setPendingModal(null);
  }, [pendingModal, activeDeck.id, savedSession, clearSavedSessionState]);

  const modalContent = useMemo(() => {
    if (!pendingModal) return null;
    if (pendingModal.kind === 'clear-history') {
      return {
        title: 'Тарихты тазалау',
        desc: `«${activeDeck.title}» пәнінің сақталған тест нәтижелері өшіріледі. Жалғастырасыз ба?`,
      };
    }
    if (pendingModal.kind === 'clear-mistakes') {
      return {
        title: 'Қателер тізімін тазалау',
        desc: `«${activeDeck.title}» пәніндегі «Қателермен жұмыс» тізімі өшіріледі. Жалғастырасыз ба?`,
      };
    }
    if (pendingModal.kind === 'delete-deck') {
      return {
        title: 'Жинақты өшіру',
        desc: 'Жүктелген тест жинағы тізімнен өшіріледі. Жалғастырасыз ба?',
      };
    }
    return {
      title: 'Тесттен шығу',
      desc: 'Ағымдағы ойын нәтижесі сақталмайды. Шығуды растайсыз ба?',
    };
  }, [pendingModal, activeDeck.title]);

  const currentQuestion = pool[currentIndex];
  const savedMistakeCount = useMemo(
    () => getMistakeQuestions(deckMistakes, activeDeck.questions).length,
    [deckMistakes, activeDeck.questions]
  );

  return (
    <div className="mx-auto flex min-h-screen max-w-[1080px] flex-col px-4 sm:px-5.5">
      <Header
        title={activeDeck.title}
        mark={activeDeck.mark}
        activeView={view}
        onNavigateSetup={handleNavigateSetup}
        onNavigateStats={handleNavigateStats}
      />

      <main className="flex-1 pt-9 pb-11">
        {view === 'setup' && (
          <SetupView
            decks={allDecks}
            activeDeck={activeDeck}
            blockIds={deckBlockIds}
            blockCounts={blockCounts}
            selectedBlock={selectedBlock}
            selectedCount={selectedCount}
            selectedTimer={selectedTimer}
            countOptions={countOptions}
            history={deckHistory}
            mistakeCount={savedMistakeCount}
            importNotice={importNotice}
            savedSession={savedSession}
            savedSessionDeckTitle={
              savedSession ? (allDecks.find((d) => d.id === savedSession.deckId)?.title ?? savedSession.deckId) : null
            }
            onSelectDeck={handleSelectDeck}
            onImportDeckFile={handleImportDeckFile}
            onRequestDeleteCustomDeck={(deckId) => setPendingModal({ kind: 'delete-deck', deckId })}
            onChangeBlock={handleBlockChange}
            onChangeCount={setSelectedCount}
            onChangeTimer={setSelectedTimer}
            onStartQuiz={startQuiz}
            onResumeSession={resumeSavedSession}
            onDiscardSavedSession={clearSavedSessionState}
            onRetrySavedMistakes={startSavedMistakesQuiz}
            onOpenStats={() => {
              setView('stats');
              window.scrollTo(0, 0);
            }}
            onOpenStudy={() => {
              setView('study');
              window.scrollTo(0, 0);
            }}
            onDownloadOfflineHtml={() => triggerStandaloneHtmlDownload(activeDeck)}
          />
        )}

        {view === 'study' && (
          <StudyView
            deck={activeDeck}
            blockIds={deckBlockIds}
            onBackToSetup={() => {
              setView('setup');
              window.scrollTo(0, 0);
            }}
          />
        )}

        {view === 'quiz' && currentQuestion && (
          <QuizView
            question={currentQuestion}
            currentIndex={currentIndex}
            totalQuestions={pool.length}
            score={score}
            timerMode={activeTimerRef.current}
            sessionMode={activeSessionMode}
            blockNoun={activeDeck.blockNoun}
            blockLabels={activeDeck.blockLabels}
            secondsLeft={secondsLeft}
            locked={locked}
            selectedChoiceIndex={selectedChoiceIndex}
            timedOut={currentTimedOut}
            onSelectChoice={(idx) => submitAnswer(idx, false)}
            onSelfGrade={submitSelfGrade}
            onSkip={() => submitAnswer(null, false)}
            onNext={handleNext}
            onRequestQuit={() => setPendingModal({ kind: 'quit-to-setup' })}
          />
        )}

        {view === 'end' && (
          <ResultsView
            score={score}
            totalQuestions={pool.length}
            elapsedSec={elapsedSec}
            timerMode={activeTimerRef.current}
            sessionMode={activeSessionMode}
            blockNoun={activeDeck.blockNoun}
            totalTimedOut={totalTimedOut}
            answers={answers}
            onRetry={
              activeSessionMode === 'mistakes'
                ? () => startMistakesQuiz(pool.map(({ choices: _c, ...q }) => q))
                : startQuiz
            }
            onRetryMistakes={startMistakesQuiz}
            onOpenStats={() => {
              setView('stats');
              window.scrollTo(0, 0);
            }}
            onBackToSetup={() => {
              setView('setup');
              window.scrollTo(0, 0);
            }}
          />
        )}

        {view === 'stats' && (
          <StatsView
            deckTitle={activeDeck.title}
            blockNoun={activeDeck.blockNoun}
            blockIds={deckBlockIds}
            history={deckHistory}
            mistakes={deckMistakes}
            allQuestions={activeDeck.questions}
            onRetryMistakes={startMistakesQuiz}
            onRequestClear={() => setPendingModal({ kind: 'clear-history' })}
            onRequestClearMistakes={() => setPendingModal({ kind: 'clear-mistakes' })}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border)] py-5 text-center text-[12px] text-[var(--ink-soft)]">
        {activeDeck.title} · Барлық {activeDeck.questions.length} сұрақ · Интернетсіз жұмыс істейді
      </footer>

      <ConfirmModal
        open={pendingModal !== null}
        title={modalContent?.title ?? 'Растау'}
        description={modalContent?.desc ?? ''}
        onConfirm={handleConfirmModal}
        onCancel={() => setPendingModal(null)}
      />
    </div>
  );
}
