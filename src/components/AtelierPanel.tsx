import React, { useState } from 'react';
import {
  BEAD_COUNT_OPTIONS,
  BEAD_SHAPES,
  BEAD_SIZES,
  formatArabicNumber,
  getFinishSpec,
  getVelvetSpec,
  GOLD_FINISHES,
  TASSEL_STYLES,
  VELVET_THEMES,
} from '../data/misbahaCatalog';
import { DhikrItem, MisbahaConfig } from '../types/misbaha';
import { BeadShapeSvg, GoldSvgDefs } from './BeadGeometry';

interface AtelierPanelProps {
  config: MisbahaConfig;
  onChangeConfig: (patch: Partial<MisbahaConfig>) => void;
  adhkar: DhikrItem[];
  activeDhikrId: string;
  onSelectDhikr: (dhikr: DhikrItem) => void;
  onAddCustomDhikr: (text: string, target: number, meaning: string) => void;
  onDeleteCustomDhikr: (id: string) => void;
}

export const AtelierPanel: React.FC<AtelierPanelProps> = ({
  config,
  onChangeConfig,
  adhkar,
  activeDhikrId,
  onSelectDhikr,
  onAddCustomDhikr,
  onDeleteCustomDhikr,
}) => {
  const [tab, setTab] = useState<'craft' | 'adhkar'>('craft');
  const [newText, setNewText] = useState('');
  const [newTarget, setNewTarget] = useState(33);
  const [newMeaning, setNewMeaning] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const velvet = getVelvetSpec(config.velvet);
  const activeFinish = getFinishSpec(config.finish);

  const handleSubmitDhikr = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newText.trim();
    if (!cleaned) return;
    onAddCustomDhikr(cleaned, Math.max(1, Math.min(1000, newTarget || 33)), newMeaning.trim() || 'ذكر مخصص');
    setNewText('');
    setNewMeaning('');
    setNewTarget(33);
    setShowAddForm(false);
  };

  return (
    <aside
      className="w-full h-full flex flex-col rounded-2xl lg:rounded-3xl overflow-hidden"
      style={{
        backgroundColor: velvet.panelBg,
        border: `1px solid ${velvet.border}`,
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Clean Segmented Tabs */}
      <div
        className="flex items-center p-2 gap-1 shrink-0"
        style={{ borderBottom: `1px solid ${velvet.border}` }}
      >
        <button
          type="button"
          onClick={() => setTab('craft')}
          className="flex-1 min-h-[42px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: tab === 'craft' ? velvet.controlActiveBg : 'transparent',
            color: tab === 'craft' ? velvet.accent : velvet.textMuted,
          }}
        >
          تخصيص الصياغة
        </button>
        <button
          type="button"
          onClick={() => setTab('adhkar')}
          className="flex-1 min-h-[42px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: tab === 'adhkar' ? velvet.controlActiveBg : 'transparent',
            color: tab === 'adhkar' ? velvet.accent : velvet.textMuted,
          }}
        >
          الأذكار والأوراد
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {tab === 'craft' ? (
          <>
            {/* 1. Gold Types / Finishes */}
            <section>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-sm font-semibold" style={{ color: velvet.textPrimary }}>
                  نوع الذهب والصياغة
                </h2>
                <span className="text-xs" style={{ color: velvet.textMuted }}>
                  {activeFinish.karatLabel}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {GOLD_FINISHES.map((finish) => {
                  const selected = config.finish === finish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => onChangeConfig({ finish: finish.id })}
                      className="min-h-[52px] flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-right transition-colors cursor-pointer"
                      style={{
                        backgroundColor: selected ? velvet.controlActiveBg : velvet.controlBg,
                        border: `1px solid ${selected ? velvet.accent : velvet.border}`,
                      }}
                    >
                      <span
                        className="w-7 h-7 rounded-full shrink-0 shadow-inner"
                        style={{
                          background: finish.swatchGradient,
                          border: `1px solid ${selected ? finish.specular : 'rgba(0,0,0,0.28)'}`,
                        }}
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className="block text-xs font-semibold truncate"
                          style={{ color: selected ? velvet.textPrimary : velvet.textSecondary }}
                        >
                          {finish.name.replace('ذهب ', '')}
                        </span>
                        <span className="block text-[10px] truncate" style={{ color: velvet.textMuted }}>
                          {finish.karatLabel}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. Bead Shapes with live SVG previews */}
            <section className="pt-5" style={{ borderTop: `1px solid ${velvet.border}` }}>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-sm font-semibold" style={{ color: velvet.textPrimary }}>
                  شكل الخرزة
                </h2>
                <span className="text-xs" style={{ color: velvet.textMuted }}>
                  ٦ أشكال منحوتة
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BEAD_SHAPES.map((shape) => {
                  const selected = config.shape === shape.id;
                  return (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() => onChangeConfig({ shape: shape.id })}
                      className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl transition-colors cursor-pointer min-h-[82px]"
                      style={{
                        backgroundColor: selected ? velvet.controlActiveBg : velvet.controlBg,
                        border: `1px solid ${selected ? velvet.accent : velvet.border}`,
                      }}
                    >
                      <svg viewBox="-16 -16 32 32" className="w-8 h-8 overflow-visible" aria-hidden="true">
                        <GoldSvgDefs prefix={`prev-${shape.id}`} finish={activeFinish} />
                        <BeadShapeSvg
                          prefix={`prev-${shape.id}`}
                          shape={shape.id}
                          radius={10}
                          finish={activeFinish}
                        />
                      </svg>
                      <span
                        className="text-[11px] font-medium text-center leading-tight whitespace-nowrap"
                        style={{ color: selected ? velvet.textPrimary : velvet.textSecondary }}
                      >
                        {shape.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Bead Sizes */}
            <section className="pt-5" style={{ borderTop: `1px solid ${velvet.border}` }}>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-sm font-semibold" style={{ color: velvet.textPrimary }}>
                  حجم الخرزة
                </h2>
                <span className="text-xs" style={{ color: velvet.textMuted }}>
                  بالمليمتر
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {BEAD_SIZES.map((s) => {
                  const selected = config.size === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onChangeConfig({ size: s.id })}
                      className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl transition-colors cursor-pointer min-h-[68px]"
                      style={{
                        backgroundColor: selected ? velvet.controlActiveBg : velvet.controlBg,
                        border: `1px solid ${selected ? velvet.accent : velvet.border}`,
                      }}
                    >
                      <span
                        className="rounded-full block"
                        style={{
                          width: `${Math.round(9 * s.radiusScale + 4)}px`,
                          height: `${Math.round(9 * s.radiusScale + 4)}px`,
                          background: activeFinish.swatchGradient,
                        }}
                      />
                      <span
                        className="text-[11px] font-semibold"
                        style={{ color: selected ? velvet.textPrimary : velvet.textSecondary }}
                      >
                        {s.name}
                      </span>
                      <span className="text-[10px]" style={{ color: velvet.textMuted }}>
                        {s.mm}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. Bead Count Types */}
            <section className="pt-5" style={{ borderTop: `1px solid ${velvet.border}` }}>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-sm font-semibold" style={{ color: velvet.textPrimary }}>
                  عدد الخرزات
                </h2>
                <span className="text-xs" style={{ color: velvet.textMuted }}>
                  نظام المسبحة
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {BEAD_COUNT_OPTIONS.map((opt) => {
                  const selected = config.beadCount === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChangeConfig({ beadCount: opt.value })}
                      title={opt.note}
                      className="min-h-[46px] flex flex-col items-center justify-center rounded-xl transition-colors cursor-pointer"
                      style={{
                        backgroundColor: selected ? velvet.controlActiveBg : velvet.controlBg,
                        border: `1px solid ${selected ? velvet.accent : velvet.border}`,
                      }}
                    >
                      <span
                        className="font-numeric text-sm font-semibold"
                        style={{ color: selected ? velvet.accent : velvet.textSecondary }}
                      >
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 5. Tassel / Karkousha */}
            <section className="pt-5" style={{ borderTop: `1px solid ${velvet.border}` }}>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-sm font-semibold" style={{ color: velvet.textPrimary }}>
                  شكل الشرابة (الكركوشة)
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {TASSEL_STYLES.map((t) => {
                  const selected = config.tassel === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChangeConfig({ tassel: t.id })}
                      className="min-h-[48px] px-3 py-2 rounded-xl text-right transition-colors cursor-pointer"
                      style={{
                        backgroundColor: selected ? velvet.controlActiveBg : velvet.controlBg,
                        border: `1px solid ${selected ? velvet.accent : velvet.border}`,
                      }}
                    >
                      <span
                        className="block text-xs font-semibold whitespace-nowrap truncate"
                        style={{ color: selected ? velvet.textPrimary : velvet.textSecondary }}
                      >
                        {t.name}
                      </span>
                      <span className="block text-[10px] truncate" style={{ color: velvet.textMuted }}>
                        {t.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 6. Velvet Backdrop Cloth */}
            <section className="pt-5" style={{ borderTop: `1px solid ${velvet.border}` }}>
              <h2 className="text-sm font-semibold mb-3" style={{ color: velvet.textPrimary }}>
                قماش العرض (الخلفية)
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {VELVET_THEMES.map((theme) => {
                  const selected = config.velvet === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onChangeConfig({ velvet: theme.id })}
                      className="min-h-[44px] flex items-center justify-center gap-2 px-2 py-2 rounded-xl transition-colors cursor-pointer"
                      style={{
                        backgroundColor: selected ? velvet.controlActiveBg : velvet.controlBg,
                        border: `1px solid ${selected ? velvet.accent : velvet.border}`,
                      }}
                    >
                      <span
                        className="w-4 h-4 rounded-full shrink-0"
                        style={{
                          backgroundColor: theme.swatch,
                          border: `1px solid ${velvet.accent}66`,
                        }}
                      />
                      <span
                        className="text-[11px] font-medium whitespace-nowrap truncate"
                        style={{ color: selected ? velvet.textPrimary : velvet.textSecondary }}
                      >
                        {theme.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        ) : (
          /* Adhkar Selection Tab */
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-semibold" style={{ color: velvet.textPrimary }}>
                اختر الذكر
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: velvet.accentSoft,
                  color: velvet.accent,
                }}
              >
                {showAddForm ? 'إلغاء' : '+ ذكر مخصص'}
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleSubmitDhikr}
                className="p-3.5 rounded-xl space-y-3"
                style={{
                  backgroundColor: velvet.controlBg,
                  border: `1px solid ${velvet.border}`,
                }}
              >
                <div>
                  <label className="block text-xs mb-1" style={{ color: velvet.textSecondary }}>
                    نص الذكر
                  </label>
                  <input
                    type="text"
                    required
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    placeholder="مثال: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ"
                    className="w-full px-3 py-2 text-sm rounded-lg outline-none"
                    style={{
                      backgroundColor: velvet.isLight ? '#FFFFFF' : 'rgba(0,0,0,0.28)',
                      color: velvet.textPrimary,
                      border: `1px solid ${velvet.border}`,
                    }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: velvet.textSecondary }}>
                      الهدف
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={newTarget}
                      onChange={(e) => setNewTarget(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm rounded-lg outline-none font-numeric"
                      style={{
                        backgroundColor: velvet.isLight ? '#FFFFFF' : 'rgba(0,0,0,0.28)',
                        color: velvet.textPrimary,
                        border: `1px solid ${velvet.border}`,
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: velvet.textSecondary }}>
                      المعنى (اختياري)
                    </label>
                    <input
                      type="text"
                      value={newMeaning}
                      onChange={(e) => setNewMeaning(e.target.value)}
                      placeholder="وصف قصير"
                      className="w-full px-3 py-2 text-sm rounded-lg outline-none"
                      style={{
                        backgroundColor: velvet.isLight ? '#FFFFFF' : 'rgba(0,0,0,0.28)',
                        color: velvet.textPrimary,
                        border: `1px solid ${velvet.border}`,
                      }}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[42px] py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  style={{
                    background: activeFinish.swatchGradient,
                    color: '#181103',
                  }}
                >
                  حفظ وإضافة للسبحة
                </button>
              </form>
            )}

            <div className="divide-y" style={{ borderColor: velvet.border }}>
              {adhkar.map((item) => {
                const selected = item.id === activeDhikrId;
                return (
                  <div
                    key={item.id}
                    className="py-3 first:pt-1 flex items-center justify-between gap-2"
                    style={{ borderColor: velvet.border }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDhikr(item)}
                      className="flex-1 text-right cursor-pointer group rounded-lg py-1 px-2 -mx-2 transition-colors"
                      style={{
                        backgroundColor: selected ? velvet.controlActiveBg : 'transparent',
                      }}
                    >
                      <span
                        className="font-display text-xl font-bold block leading-snug"
                        style={{ color: selected ? velvet.accent : velvet.textPrimary }}
                      >
                        {item.text}
                      </span>
                      <span className="text-xs block mt-0.5" style={{ color: velvet.textMuted }}>
                        {item.meaning} · الهدف {formatArabicNumber(item.target)}
                      </span>
                    </button>
                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomDhikr(item.id)}
                        className="min-h-[36px] px-2.5 text-xs rounded-lg cursor-pointer shrink-0"
                        style={{ color: velvet.textMuted }}
                        title="حذف الذكر المخصص"
                      >
                        حذف
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
