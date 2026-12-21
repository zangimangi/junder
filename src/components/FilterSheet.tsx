import { MAX_DISTANCE_LIMIT, type Filters } from "../store";
import "./FilterSheet.css";

type FilterSheetProps = {
  open: boolean;
  filters: Filters;
  tags: string[];
  onChange: (filters: Filters) => void;
  onClose: () => void;
};

export function FilterSheet({
  open,
  filters,
  tags,
  onChange,
  onClose,
}: FilterSheetProps): React.JSX.Element | null {
  if (!open) {
    return null;
  }

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-label="絞り込み"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-handle" />
        <h2 className="sheet-title">絞り込み</h2>

        <div className="filter-row">
          <span className="filter-label">距離</span>
          <span className="filter-value">
            {filters.maxDistance >= MAX_DISTANCE_LIMIT
              ? "制限なし"
              : `${filters.maxDistance} km以内`}
          </span>
        </div>
        <input
          type="range"
          className="filter-range"
          min={1}
          max={MAX_DISTANCE_LIMIT}
          step={1}
          value={filters.maxDistance}
          onChange={(event) =>
            onChange({ ...filters, maxDistance: Number(event.target.value) })
          }
          aria-label="距離の上限"
        />

        <div className="filter-row">
          <span className="filter-label">趣味タグ</span>
        </div>
        <div className="filter-chips">
          <button
            type="button"
            className={`filter-chip${filters.tag === null ? " is-selected" : ""}`}
            onClick={() => onChange({ ...filters, tag: null })}
          >
            すべて
          </button>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`filter-chip${filters.tag === tag ? " is-selected" : ""}`}
              onClick={() =>
                onChange({ ...filters, tag: filters.tag === tag ? null : tag })
              }
            >
              {tag}
            </button>
          ))}
        </div>

        <button type="button" className="sheet-done" onClick={onClose}>
          完了
        </button>
      </div>
    </div>
  );
}
