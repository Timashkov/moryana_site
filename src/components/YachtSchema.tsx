import { useState } from 'react';
import { formatPercent, pluralizeNodes } from '../utils/progress';

type Node = {
  id: string;
  title: string;
  status: 'not_started' | 'in_progress' | 'done';
  progress?: number;
  position?: { x: number; y: number };
  hours?: number;
};

type YachtSchemaProps = {
  nodes: Node[];
  percent: number | null;
  totalHours: number;
  totalCount: number;
  activeTasksCount?: number;
};

const statusColors: Record<Node['status'], string> = {
  not_started: '#ef4444',
  in_progress: '#f59e0b',
  done: '#10b981',
};

const statusLabels: Record<Node['status'], string> = {
  not_started: 'НЕ НАЧАТО',
  in_progress: 'В РАБОТЕ',
  done: 'ГОТОВО',
};

const statusBadgeClasses: Record<Node['status'], string> = {
  not_started: 'bg-red-500/20 text-red-400',
  in_progress: 'bg-amber-500/20 text-amber-400',
  done: 'bg-emerald-500/20 text-emerald-400',
};

export default function YachtSchema({ nodes, percent, totalHours, totalCount, activeTasksCount = 0 }: YachtSchemaProps) {
  const [activeNode, setActiveNode] = useState<Node | null>(null);
  const hasNodes = totalCount > 0;
  const progressLabel = formatPercent(percent);
  // Маркеры только для узлов с валидными координатами в viewBox 0 0 100 60
  const positionedNodes = nodes.filter(
    (n) => n.position && n.position.x >= 0 && n.position.x <= 100 && n.position.y >= 0 && n.position.y <= 60,
  );
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const yachtImage = `${base}/images/full_n_hull.svg`;

  return (
    <div className="relative w-full">
      <div className="relative w-full aspect-[4/3] md:aspect-[16/9]">
        {/* [A] FLOATING STATUS */}
        <div className="absolute top-2 left-2 md:top-6 md:left-6 glass-card p-2 md:p-4 z-10 max-w-[180px] md:max-w-none">
          <h3 className="mono text-[10px] md:text-sm accent-amber font-bold">МОРЯНА / АЛЬКОР</h3>
          <p className="text-[10px] md:text-xs text-slate-400 mt-1">
            Готовность: <span className="accent-cyan font-bold">{progressLabel}</span>
          </p>
          <p className="text-[10px] md:text-xs text-slate-400">
            {hasNodes ? `${totalCount} ${pluralizeNodes(totalCount)} · ${totalHours} ч` : 'n/a'}
          </p>
          {activeTasksCount > 0 && (
            <a href={`${base}/tasks/#in_progress`} className="text-[10px] md:text-xs accent-cyan mt-1 inline-block underline decoration-cyan-400/30 hover:decoration-cyan-400">
              В работе: {activeTasksCount} {activeTasksCount === 1 ? 'задача' : activeTasksCount < 5 ? 'задачи' : 'задач'} →
            </a>
          )}
        </div>

        {/* [B] SVG СХЕМА */}
        <svg viewBox="0 0 100 60" className="w-full h-full" role="img" aria-label="Схема яхты с узлами реставрации">
          <title>Схема яхты Моряна</title>
          <defs>
            <pattern id="grid20" width="5" height="5" patternUnits="userSpaceOnUse">
              <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(26,42,66,0.55)" strokeWidth="0.08" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="100" height="60" fill="url(#grid20)" opacity="0.35" />

          {/* Реальная схема яхты */}
          <image
            href={yachtImage}
            x="0"
            y="0"
            width="100"
            height="60"
            preserveAspectRatio="xMidYMid meet"
            pointerEvents="none"
            aria-hidden="true"
          />

          {/* Маркеры узлов */}
          {positionedNodes.map((node) => {
            const color = statusColors[node.status];
            const isActive = activeNode?.id === node.id;
            const x = node.position!.x;
            const y = node.position!.y;
            return (
              <g
                key={node.id}
                onClick={() => setActiveNode(node)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveNode(node);
                  }
                }}
                className="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label={`${node.title}. Статус: ${statusLabels[node.status]}`}
                aria-pressed={isActive}
              >
                {/* Hit-area */}
                <circle cx={x} cy={y} r="5" fill="transparent" />
                {/* Glow ring */}
                <circle
                  cx={x}
                  cy={y}
                  r={isActive ? 2.8 : 2.2}
                  fill="rgba(10,22,40,0.35)"
                  stroke={color}
                  strokeWidth="0.25"
                  className="pointer-events-none"
                />
                {/* Визуальный маркер */}
                <circle
                  cx={x}
                  cy={y}
                  r={isActive ? 1.7 : 1.4}
                  fill={color}
                  style={{ filter: `drop-shadow(0 0 2px ${color})` }}
                  className="pointer-events-none"
                />
              </g>
            );
          })}
        </svg>

        {/* [C] NODE DETAILS (desktop floating) */}
        {activeNode && (
          <div className="hidden md:block absolute top-1/2 right-6 -translate-y-1/2 glass-card p-4 w-64 z-10 card-animate">
            <div className="flex justify-between items-start gap-3">
              <h4 className="mono text-base accent-amber font-bold">{activeNode.title}</h4>
              <button
                onClick={() => setActiveNode(null)}
                className="text-slate-400 hover:text-white text-sm min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center"
                aria-label="Закрыть панель узла"
                type="button"
              >
                ✕
              </button>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full mt-2 inline-block ${statusBadgeClasses[activeNode.status]}`}>
              {statusLabels[activeNode.status]}
            </span>
            {typeof activeNode.progress === 'number' && (
              <p className="text-xs text-slate-400 mt-2">
                Прогресс: <span className="accent-cyan font-bold">{formatPercent(activeNode.progress)}</span>
              </p>
            )}
            {typeof activeNode.hours === 'number' && (
              <p className="text-xs text-slate-400 mt-2">{activeNode.hours} часов</p>
            )}
            <a href={`${base}/nodes/${activeNode.id}/`} className="btn-primary mt-3 text-xs w-full block text-center">
              Подробнее →
            </a>
          </div>
        )}
      </div>

      {/* [C] NODE DETAILS (mobile below schema) */}
      {activeNode && (
        <div className="md:hidden mt-3 glass-card p-3 mx-2 mb-2 card-animate">
          <div className="flex justify-between items-start gap-3">
            <div>
              <h4 className="mono text-sm accent-amber font-bold">{activeNode.title}</h4>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className={`text-[11px] px-2 py-1 rounded-full inline-block ${statusBadgeClasses[activeNode.status]}`}>
                  {statusLabels[activeNode.status]}
                </span>
                {typeof activeNode.progress === 'number' && (
                  <span className="text-[11px] text-slate-400">
                    Прогресс: <b className="accent-cyan">{formatPercent(activeNode.progress)}</b>
                  </span>
                )}
                {typeof activeNode.hours === 'number' && (
                  <span className="text-[11px] text-slate-400">{activeNode.hours} часов</span>
                )}
              </div>
            </div>
            <button
              onClick={() => setActiveNode(null)}
              className="text-slate-400 hover:text-white text-sm min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center"
              aria-label="Закрыть панель узла"
              type="button"
            >
              ✕
            </button>
          </div>
          <a href={`${base}/nodes/${activeNode.id}/`} className="btn-primary mt-3 text-xs w-full block text-center">
            Подробнее →
          </a>
        </div>
      )}
    </div>
  );
}
