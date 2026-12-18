import { useCallback, useId, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';

interface Props {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  beforeLabel?: string;
  afterLabel?: string;
  initial?: number; // 0-100
  className?: string;
}

function clamp(n: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, n));
}

export default function ImageCompare({
  beforeSrc,
  afterSrc,
  beforeAlt = 'До',
  afterAlt = 'После',
  beforeLabel = 'До',
  afterLabel = 'После',
  initial = 50,
  className = '',
}: Props) {
  const [position, setPosition] = useState(clamp(initial));
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const labelId = useId();

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clamp(next));
  }, []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current && e.buttons !== 1 && e.pointerType === 'mouse') return;
    if (!draggingRef.current && e.pointerType !== 'mouse') return;
    updateFromClientX(e.clientX);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPosition((p) => clamp(p - 1)); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setPosition((p) => clamp(p + 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setPosition(0); }
    else if (e.key === 'End') { e.preventDefault(); setPosition(100); }
  };

  return (
    <div className={`image-compare glass-card ${className}`.trim()}>
      <div className="image-compare-topline mono">
        <span id={labelId}>BEFORE / AFTER</span>
        <span className="accent-cyan">{Math.round(position)}%</span>
      </div>

      <div
        ref={containerRef}
        className="image-compare-viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <img src={afterSrc} alt={afterAlt} className="compare-image" loading="lazy" decoding="async" draggable={false} />
        <img
          src={beforeSrc}
          alt={beforeAlt}
          className="compare-image compare-image-overlay"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          loading="lazy"
          decoding="async"
          draggable={false}
        />

        <div className="compare-line" style={{ left: `${position}%` }} aria-hidden="true">
          <div
            className="compare-handle"
            role="slider"
            tabIndex={0}
            aria-labelledby={labelId}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(position)}
            aria-label="Положение слайдера сравнения"
            onKeyDown={onKeyDown}
          >
            <span className="handle-arrow">‹</span>
            <span className="handle-arrow">›</span>
          </div>
        </div>

        <span className="compare-badge compare-badge-before mono">{beforeLabel}</span>
        <span className="compare-badge compare-badge-after mono">{afterLabel}</span>
      </div>

      <p className="compare-hint muted">Перетаскивайте ползунок (touch/mouse) или используйте стрелки клавиатуры (шаг 1%).</p>

      <style>{`
        .image-compare { padding: 0.85rem; }
        .image-compare-topline {
          display: flex; justify-content: space-between; gap: 1rem; align-items: center;
          margin-bottom: 0.75rem; color: #c9d7e2; font-size: 0.72rem; letter-spacing: 0.05em;
        }
        .image-compare-viewport {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 10;
          overflow: hidden;
          border-radius: 12px;
          border: 1px solid rgba(232,220,196,0.12);
          background: #0a1628;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          cursor: ew-resize;
        }
        .compare-image {
          position: absolute; inset: 0;
          width: 100%; height: 100%; object-fit: cover;
          pointer-events: none;
          display: block;
        }
        .compare-image-overlay { will-change: clip-path; }
        .compare-line {
          position: absolute; top: 0; bottom: 0;
          width: 0; transform: translateX(-50%);
          pointer-events: none;
        }
        .compare-line::before {
          content: "";
          position: absolute; top: 0; bottom: 0; left: 50%;
          width: 2px; transform: translateX(-50%);
          background: rgba(232,220,196,0.9);
          box-shadow: 0 0 0 1px rgba(10,22,40,0.35), 0 0 18px rgba(34,211,238,0.25);
        }
        .compare-handle {
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 44px; height: 44px; min-width: 44px; min-height: 44px;
          border-radius: 999px;
          border: 1px solid rgba(245,158,11,0.75);
          background: rgba(10,22,40,0.72);
          color: #f8f3e8;
          display: inline-flex; align-items: center; justify-content: center; gap: 2px;
          box-shadow: 0 0 0 4px rgba(245,158,11,0.12), 0 8px 20px rgba(0,0,0,0.35);
          pointer-events: auto;
          cursor: ew-resize;
        }
        .compare-handle:focus-visible { outline: 2px solid #22d3ee; outline-offset: 2px; }
        .handle-arrow { font-size: 18px; line-height: 1; color: #fde68a; user-select: none; }
        .compare-badge {
          position: absolute; top: 0.75rem;
          padding: 0.4rem 0.6rem;
          border-radius: 8px;
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          color: #f3ead8;
          background: rgba(10,22,40,0.58);
          border: 1px solid rgba(232,220,196,0.14);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          pointer-events: none;
        }
        .compare-badge-before { left: 0.75rem; }
        .compare-badge-after { right: 0.75rem; }
        .compare-hint { margin: 0.8rem 0 0; font-size: 0.88rem; line-height: 1.6; }
        @media (max-width: 640px) {
          .image-compare-viewport { aspect-ratio: 4 / 5; }
          .compare-badge { font-size: 0.62rem; }
        }
      `}</style>
    </div>
  );
}
