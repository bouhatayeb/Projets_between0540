import React from 'react';
import { formatArabicNumber, getVelvetSpec } from '../data/misbahaCatalog';
import { TasbihSession, VelvetThemeId } from '../types/misbaha';

interface HistoryViewProps {
  velvetId: VelvetThemeId;
  lifetimeTotal: number;
  todayTotal: number;
  completedRoundsTotal: number;
  sessions: TasbihSession[];
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  velvetId,
  lifetimeTotal,
  todayTotal,
  completedRoundsTotal,
  sessions,
  onClearHistory,
}) => {
  const velvet = getVelvetSpec(velvetId);

  const formatDate = (ts: number) => {
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ts));
    } catch {
      return '';
    }
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            className={`font-display text-3xl sm:text-4xl font-bold mb-1.5 ${
              velvet.isLight ? 'gold-title-dark' : 'gold-title'
            }`}
          >
            سجل التسبيحات
          </h2>
          <p className="text-sm" style={{ color: velvet.textSecondary }}>
            إحصاءاتك المحفوظة تلقائياً على جهازك لمواصلة أورادك اليومية بهدوء.
          </p>
        </div>

        {sessions.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: velvet.controlBg,
              color: velvet.textSecondary,
              border: `1px solid ${velvet.border}`,
            }}
          >
            مسح السجل
          </button>
        )}
      </div>

      {/* 3 clean uncrowded KPI summary figures */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 rounded-2xl overflow-hidden"
        style={{
          backgroundColor: velvet.panelBg,
          border: `1px solid ${velvet.border}`,
        }}
      >
        <div
          className="p-6 text-center border-b sm:border-b-0 sm:border-l"
          style={{ borderColor: velvet.border }}
        >
          <div className="text-xs mb-1.5" style={{ color: velvet.textMuted }}>
            إجمالي التسبيحات
          </div>
          <div className="font-numeric text-3xl font-semibold" style={{ color: velvet.accent }}>
            {formatArabicNumber(lifetimeTotal)}
          </div>
        </div>
        <div
          className="p-6 text-center border-b sm:border-b-0 sm:border-l"
          style={{ borderColor: velvet.border }}
        >
          <div className="text-xs mb-1.5" style={{ color: velvet.textMuted }}>
            تسبيحات اليوم
          </div>
          <div className="font-numeric text-3xl font-semibold" style={{ color: velvet.textPrimary }}>
            {formatArabicNumber(todayTotal)}
          </div>
        </div>
        <div className="p-6 text-center">
          <div className="text-xs mb-1.5" style={{ color: velvet.textMuted }}>
            الدورات المكتملة
          </div>
          <div className="font-numeric text-3xl font-semibold" style={{ color: velvet.textPrimary }}>
            {formatArabicNumber(completedRoundsTotal)}
          </div>
        </div>
      </div>

      {/* Chronological session list */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          backgroundColor: velvet.panelBg,
          border: `1px solid ${velvet.border}`,
        }}
      >
        <div className="px-6 py-4" style={{ borderBottom: `1px solid ${velvet.border}` }}>
          <h3 className="text-sm font-semibold" style={{ color: velvet.textPrimary }}>
            الجلسات الأخيرة
          </h3>
        </div>

        {sessions.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-xl mb-1" style={{ color: velvet.textSecondary }}>
              لا توجد جلسات محفوظة بعد
            </p>
            <p className="text-xs" style={{ color: velvet.textMuted }}>
              ابدأ التسبيح في صفحة المسبحة ثم اضغط حفظ الجلسة لتظهر هنا.
            </p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: velvet.border }}>
            {sessions.map((session) => (
              <div
                key={session.id}
                className="px-6 py-4 flex flex-wrap items-center justify-between gap-3"
                style={{ borderColor: velvet.border }}
              >
                <div className="min-w-0">
                  <div className="font-display text-xl font-bold leading-snug" style={{ color: velvet.textPrimary }}>
                    {session.dhikrText}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: velvet.textMuted }}>
                    {session.misbahaSummary} · {formatDate(session.timestamp)}
                  </div>
                </div>
                <div className="text-left shrink-0">
                  <div className="font-numeric text-lg font-semibold" style={{ color: velvet.accent }}>
                    {formatArabicNumber(session.count)}
                  </div>
                  <div className="text-[11px]" style={{ color: velvet.textMuted }}>
                    {formatArabicNumber(session.completedRounds)} دورة مكتملة
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
