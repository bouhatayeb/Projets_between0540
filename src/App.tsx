import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AtelierPanel } from './components/AtelierPanel';
import { CollectionGallery } from './components/CollectionGallery';
import { HistoryView } from './components/HistoryView';
import { InteractiveMisbaha } from './components/InteractiveMisbaha';
import {
  DEFAULT_ADHKAR,
  DEFAULT_CONFIG,
  formatArabicNumber,
  getFinishSpec,
  getShapeSpec,
  getSizeSpec,
  getVelvetSpec,
} from './data/misbahaCatalog';
import {
  ActiveView,
  DhikrItem,
  MisbahaConfig,
  MisbahaPreset,
  TasbihSession,
} from './types/misbaha';
import { playBeadClick, playRoundCompleteChime } from './utils/soundEngine';

const STORAGE_KEY = 'gold_misbaha_state_v1';

interface PersistedState {
  config: MisbahaConfig;
  count: number;
  activeDhikrId: string;
  customAdhkar: DhikrItem[];
  lifetimeTotal: number;
  todayTotal: number;
  todayDate: string;
  completedRoundsTotal: number;
  sessions: TasbihSession[];
  soundEnabled: boolean;
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function loadInitialState(): PersistedState {
  const fallback: PersistedState = {
    config: DEFAULT_CONFIG,
    count: 0,
    activeDhikrId: DEFAULT_ADHKAR[0].id,
    customAdhkar: [],
    lifetimeTotal: 0,
    todayTotal: 0,
    todayDate: getTodayKey(),
    completedRoundsTotal: 0,
    sessions: [],
    soundEnabled: true,
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const todayKey = getTodayKey();
    return {
      config: { ...DEFAULT_CONFIG, ...(parsed.config ?? {}) },
      count: typeof parsed.count === 'number' && parsed.count >= 0 ? parsed.count : 0,
      activeDhikrId: typeof parsed.activeDhikrId === 'string' ? parsed.activeDhikrId : DEFAULT_ADHKAR[0].id,
      customAdhkar: Array.isArray(parsed.customAdhkar) ? parsed.customAdhkar : [],
      lifetimeTotal: typeof parsed.lifetimeTotal === 'number' ? parsed.lifetimeTotal : 0,
      todayTotal: parsed.todayDate === todayKey && typeof parsed.todayTotal === 'number' ? parsed.todayTotal : 0,
      todayDate: todayKey,
      completedRoundsTotal: typeof parsed.completedRoundsTotal === 'number' ? parsed.completedRoundsTotal : 0,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions.slice(0, 60) : [],
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeView, setActiveView] = useState<ActiveView>('misbaha');
  const [pulseKey, setPulseKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const allAdhkar = useMemo(
    () => [...state.customAdhkar, ...DEFAULT_ADHKAR],
    [state.customAdhkar]
  );

  const activeDhikr = useMemo(
    () => allAdhkar.find((d) => d.id === state.activeDhikrId) ?? DEFAULT_ADHKAR[0],
    [allAdhkar, state.activeDhikrId]
  );

  const velvet = getVelvetSpec(state.config.velvet);
  const activeFinish = getFinishSpec(state.config.finish);
  const activeShape = getShapeSpec(state.config.shape);
  const activeSize = getSizeSpec(state.config.size);

  // Use strand bead count as target when user changes strand count, or dhikr target when selecting dhikr
  const currentTarget = state.config.beadCount;
  const currentRound = state.count === 0 ? 1 : Math.floor((state.count - 1) / currentTarget) + 1;

  const handleAdvance = useCallback(() => {
    const todayKey = getTodayKey();
    setState((prev) => {
      const nextCount = prev.count + 1;
      const target = prev.config.beadCount;
      const completedNow = nextCount % target === 0;
      const isDivider =
        (target === 33 && (nextCount % 33 === 11 || nextCount % 33 === 22)) ||
        (target === 45 && (nextCount % 45 === 15 || nextCount % 45 === 30)) ||
        (target === 99 && (nextCount % 99 === 33 || nextCount % 99 === 66)) ||
        (target === 100 && (nextCount % 100 === 33 || nextCount % 100 === 66));

      if (prev.soundEnabled) {
        if (completedNow) {
          playRoundCompleteChime();
        } else {
          playBeadClick(getFinishSpec(prev.config.finish), isDivider);
        }
      }

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(completedNow ? [30, 45, 30] : isDivider ? 20 : 10);
      }

      if (completedNow) {
        const roundNum = Math.floor(nextCount / target);
        window.setTimeout(() => {
          showToast(`أتممت الدورة ${formatArabicNumber(roundNum)} من ${activeDhikr.text}`);
        }, 0);
      }

      return {
        ...prev,
        count: nextCount,
        lifetimeTotal: prev.lifetimeTotal + 1,
        todayTotal: (prev.todayDate === todayKey ? prev.todayTotal : 0) + 1,
        todayDate: todayKey,
        completedRoundsTotal: prev.completedRoundsTotal + (completedNow ? 1 : 0),
      };
    });
    setPulseKey((k) => k + 1);
  }, [activeDhikr.text, showToast]);

  const handleUndo = useCallback(() => {
    setState((prev) => {
      if (prev.count === 0) return prev;
      const todayKey = getTodayKey();
      const wasCompleted = prev.count % prev.config.beadCount === 0;
      return {
        ...prev,
        count: prev.count - 1,
        lifetimeTotal: Math.max(0, prev.lifetimeTotal - 1),
        todayTotal: prev.todayDate === todayKey ? Math.max(0, prev.todayTotal - 1) : 0,
        completedRoundsTotal: Math.max(0, prev.completedRoundsTotal - (wasCompleted ? 1 : 0)),
      };
    });
    setPulseKey((k) => k + 1);
  }, []);

  const handleReset = useCallback(() => {
    setState((prev) => ({ ...prev, count: 0 }));
    showToast('تم تصفير العداد');
  }, [showToast]);

  const handleSaveSession = useCallback(() => {
    if (state.count === 0) {
      showToast('ابدأ التسبيح أولاً لحفظ الجلسة');
      return;
    }
    const summary = `${activeFinish.name} · ${activeShape.name} · ${activeSize.mm}`;
    const newSession: TasbihSession = {
      id: `sess-${Date.now()}`,
      dhikrId: activeDhikr.id,
      dhikrText: activeDhikr.text,
      count: state.count,
      target: currentTarget,
      completedRounds: Math.floor(state.count / currentTarget),
      timestamp: Date.now(),
      misbahaSummary: summary,
    };
    setState((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions].slice(0, 60),
      count: 0,
    }));
    showToast(`تم حفظ ${formatArabicNumber(state.count)} تسبيحة في السجل`);
  }, [activeDhikr, activeFinish.name, activeShape.name, activeSize.mm, currentTarget, showToast, state.count]);

  const handleChangeConfig = useCallback((patch: Partial<MisbahaConfig>) => {
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, ...patch },
    }));
  }, []);

  const handleSelectPreset = useCallback(
    (preset: MisbahaPreset) => {
      setState((prev) => ({
        ...prev,
        config: { ...preset.config },
      }));
      setActiveView('misbaha');
      showToast(`تم تفعيل ${preset.name}`);
    },
    [showToast]
  );

  const handleSelectDhikr = useCallback(
    (dhikr: DhikrItem) => {
      setState((prev) => ({
        ...prev,
        activeDhikrId: dhikr.id,
        count: 0,
      }));
      showToast(`تم اختيار: ${dhikr.text}`);
    },
    [showToast]
  );

  const handleAddCustomDhikr = useCallback(
    (text: string, target: number, meaning: string) => {
      const item: DhikrItem = {
        id: `custom-${Date.now()}`,
        text,
        target,
        meaning,
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        customAdhkar: [item, ...prev.customAdhkar],
        activeDhikrId: item.id,
        count: 0,
      }));
      showToast('تمت إضافة الذكر المخصص');
    },
    [showToast]
  );

  const handleDeleteCustomDhikr = useCallback((id: string) => {
    setState((prev) => {
      const filtered = prev.customAdhkar.filter((d) => d.id !== id);
      return {
        ...prev,
        customAdhkar: filtered,
        activeDhikrId: prev.activeDhikrId === id ? DEFAULT_ADHKAR[0].id : prev.activeDhikrId,
      };
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      sessions: [],
      lifetimeTotal: 0,
      todayTotal: 0,
      completedRoundsTotal: 0,
    }));
    showToast('تم مسح سجل التسبيحات');
  }, [showToast]);

  const handleToggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  // Global keyboard shortcut (Space to count while on misbaha view & not typing)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeView !== 'misbaha') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      if (e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key.toLowerCase() === 'r') {
        handleReset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, handleAdvance, handleReset]);

  return (
    <div
      className={`min-h-screen w-full flex flex-col transition-colors duration-300 ${velvet.cssClass}`}
      style={{ color: velvet.textPrimary }}
    >
      {/* Top Bar Contract: 1-line Wordmark — Clean Text Nav Links — 1 Primary Action */}
      <header
        className="sticky top-0 z-30 w-full backdrop-blur-md"
        style={{
          backgroundColor: velvet.isLight ? 'rgba(243, 237, 223, 0.86)' : 'rgba(13, 11, 8, 0.82)',
          borderBottom: `1px solid ${velvet.border}`,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('misbaha')}
            className={`font-display text-2xl font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              velvet.isLight ? 'gold-title-dark' : 'gold-title'
            }`}
          >
            سبحة الذهب
          </button>

          {/* Zone 2: Clean Typography Navigation Links */}
          <nav className="flex items-center gap-5 sm:gap-8 text-sm font-medium">
            {(
              [
                { id: 'misbaha', label: 'المسبحة' },
                { id: 'gallery', label: 'المعرض' },
                { id: 'history', label: 'السجل' },
              ] as { id: ActiveView; label: string }[]
            ).map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className="relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  style={{ color: active ? velvet.accent : velvet.textSecondary }}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute bottom-0 right-0 left-0 h-[2px] rounded-full"
                      style={{ backgroundColor: velvet.accent }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={handleSaveSession}
            className="min-h-[40px] px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-transform active:scale-95"
            style={{
              background: activeFinish.swatchGradient,
              color: activeFinish.id === 'white' ? '#1E170A' : '#181103',
            }}
          >
            حفظ الجلسة
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">
        {activeView === 'misbaha' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-8">
            <div className="flex flex-col lg:flex-row items-stretch gap-6 lg:gap-8">
              {/* Interactive Golden Misbaha Centerpiece Stage */}
              <div className="flex-1 min-w-0 flex flex-col items-center justify-center min-h-[580px] lg:min-h-[700px]">
                <InteractiveMisbaha
                  config={state.config}
                  count={state.count}
                  target={currentTarget}
                  round={currentRound}
                  activeDhikrText={activeDhikr.text}
                  activeDhikrMeaning={activeDhikr.meaning}
                  onAdvance={handleAdvance}
                  onUndo={handleUndo}
                  onReset={handleReset}
                  soundEnabled={state.soundEnabled}
                  onToggleSound={handleToggleSound}
                  pulseKey={pulseKey}
                />
              </div>

              {/* Refined Atelier Customizer Sidebar */}
              <div className="w-full lg:w-[400px] xl:w-[430px] shrink-0 lg:max-h-[720px]">
                <AtelierPanel
                  config={state.config}
                  onChangeConfig={handleChangeConfig}
                  adhkar={allAdhkar}
                  activeDhikrId={activeDhikr.id}
                  onSelectDhikr={handleSelectDhikr}
                  onAddCustomDhikr={handleAddCustomDhikr}
                  onDeleteCustomDhikr={handleDeleteCustomDhikr}
                />
              </div>
            </div>
          </div>
        )}

        {activeView === 'gallery' && (
          <CollectionGallery
            currentConfig={state.config}
            onSelectPreset={handleSelectPreset}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            velvetId={state.config.velvet}
            lifetimeTotal={state.lifetimeTotal}
            todayTotal={state.todayTotal}
            completedRoundsTotal={state.completedRoundsTotal}
            sessions={state.sessions}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer
        className="w-full py-5 px-4 text-center text-xs"
        style={{
          borderTop: `1px solid ${velvet.border}`,
          color: velvet.textMuted,
        }}
      >
        <span>سبحة الذهب</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>إجمالي تسبيحاتك المحفوظة: {formatArabicNumber(state.lifetimeTotal)}</span>
      </footer>

      {/* Gentle Golden Notification Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium shadow-xl transition-all duration-200 whitespace-nowrap max-w-[92vw] truncate"
          style={{
            backgroundColor: velvet.isLight ? '#231A0A' : '#1E1A12',
            color: velvet.isLight ? '#F7E695' : '#F6E27A',
            border: `1px solid ${velvet.accent}66`,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
