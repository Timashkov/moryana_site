# T-STATE-001 — Устаревшая модель состояния (deprecated)

- Status: `deprecated` (заменена `T-PROGRESS-001`)
- Date: 2026-12-22

Модель «8 узлов + `progress` на уровне узла + `Σ(progress × weight) / Σ(weight)`», снимок `docs/state/current-snapshot.md` и связанные поля `plannedHours / hoursSpent / dateUpdated / confidence / evidence` **не реализовывались и признаны устаревшими**.

Актуальные требования к прогрессу: `docs/tasks/T-PROGRESS-001-weighted-model.md` (трёхуровневая модель «стадии → узлы → категории», 61 шпангоут, 4 категории).
