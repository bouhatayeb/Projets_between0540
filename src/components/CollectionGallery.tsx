import React from 'react';
import {
  formatArabicNumber,
  getFinishSpec,
  getShapeSpec,
  getSizeSpec,
  getTasselSpec,
  getVelvetSpec,
  MISBAHA_PRESETS,
} from '../data/misbahaCatalog';
import { MisbahaConfig, MisbahaPreset } from '../types/misbaha';
import { MiniatureMisbaha } from './MiniatureMisbaha';

interface CollectionGalleryProps {
  currentConfig: MisbahaConfig;
  onSelectPreset: (preset: MisbahaPreset) => void;
}

export const CollectionGallery: React.FC<CollectionGalleryProps> = ({
  currentConfig,
  onSelectPreset,
}) => {
  const velvet = getVelvetSpec(currentConfig.velvet);

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="max-w-2xl mb-10">
        <h2
          className={`font-display text-3xl sm:text-4xl font-bold mb-2 ${
            velvet.isLight ? 'gold-title-dark' : 'gold-title'
          }`}
          style={{ textWrap: 'balance' }}
        >
          معرض النماذج الذهبية
        </h2>
        <p className="text-sm sm:text-base leading-relaxed" style={{ color: velvet.textSecondary }}>
          ست تصاميم منتقاة بعناية تجمع بين أشكال الخرزات الكلاسيكية وعيارات الذهب المختلفة وأحجامها المتنوعة. اختر أي نموذج لتجربته فوراً.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {MISBAHA_PRESETS.map((preset) => {
          const finish = getFinishSpec(preset.config.finish);
          const shape = getShapeSpec(preset.config.shape);
          const size = getSizeSpec(preset.config.size);
          const tassel = getTasselSpec(preset.config.tassel);
          const cardVelvet = getVelvetSpec(preset.config.velvet);

          const isCurrent =
            currentConfig.shape === preset.config.shape &&
            currentConfig.finish === preset.config.finish &&
            currentConfig.size === preset.config.size &&
            currentConfig.beadCount === preset.config.beadCount &&
            currentConfig.tassel === preset.config.tassel;

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className="group text-right flex flex-col rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-1 cursor-pointer"
              style={{
                backgroundColor: velvet.panelBg,
                border: `1px solid ${isCurrent ? velvet.accent : velvet.border}`,
              }}
            >
              {/* Miniature stage matching the preset's velvet cloth */}
              <div
                className={`relative h-56 w-full flex items-center justify-center p-4 ${cardVelvet.cssClass}`}
                style={{ borderBottom: `1px solid ${velvet.border}` }}
              >
                <div className="w-44 h-48 transition-transform duration-300 group-hover:scale-105">
                  <MiniatureMisbaha config={preset.config} />
                </div>
              </div>

              {/* Clean typographic metadata (zero pills) */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[11px] mb-1" style={{ color: velvet.accent }}>
                    {preset.origin} · {finish.karatLabel}
                  </div>
                  <h3 className="font-display text-2xl font-bold leading-tight" style={{ color: velvet.textPrimary }}>
                    {preset.name}
                  </h3>
                  <p className="text-xs leading-relaxed mt-2" style={{ color: velvet.textSecondary }}>
                    {preset.description}
                  </p>
                </div>

                <div
                  className="pt-3 flex items-center justify-between text-[11px]"
                  style={{ borderTop: `1px solid ${velvet.border}`, color: velvet.textMuted }}
                >
                  <span>
                    {shape.name} · {size.mm} · {formatArabicNumber(preset.config.beadCount)} خرزة
                  </span>
                  <span className="font-semibold" style={{ color: isCurrent ? velvet.accent : velvet.textPrimary }}>
                    {isCurrent ? 'مُفعّلة' : 'اختيار ←'}
                  </span>
                </div>
                <span className="sr-only">{tassel.name}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
