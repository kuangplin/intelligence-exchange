import { US_STATE_PATHS } from "./us-heatmap-data";

type UsHeatmapProps = {
  values: Record<string, number>;
  selectedState: string;
  onStateSelect: (stateName: string) => void;
};

function heatColor(value: number) {
  if (value >= 86) return "#c8102e";
  if (value >= 72) return "#e25b67";
  if (value >= 58) return "#ef9aa2";
  if (value >= 44) return "#f5c7cd";
  return "#f9e6e9";
}

export function UsHeatmap({ values, selectedState, onStateSelect }: Readonly<UsHeatmapProps>) {
  const selectedValue = values[selectedState] ?? 0;

  return (
    <div className="us-heatmap-card">
      <svg viewBox="-58 13 1016 594" className="us-heatmap" role="img" aria-label="Sales heatmap by state">
        {US_STATE_PATHS.map((state) => {
          const value = values[state.name] ?? 35;
          const selected = state.name === selectedState;

          return (
            <path
              key={state.id}
              d={state.path}
              className={`us-heatmap-state${selected ? " us-heatmap-state-selected" : ""}`}
              fill={heatColor(value)}
              onClick={() => onStateSelect(state.name)}
              tabIndex={0}
              role="button"
              aria-label={`${state.name}: ${value}% sales index`}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onStateSelect(state.name);
                }
              }}
            />
          );
        })}
      </svg>

      <div className="us-heatmap-meta">
        <div>
          <strong>{selectedState}</strong>
          <span>{selectedValue}% sales index</span>
        </div>
        <div className="us-heatmap-legend" aria-hidden="true">
          <span>Low</span>
          <i />
          <i />
          <i />
          <i />
          <span>High</span>
        </div>
      </div>
    </div>
  );
}
