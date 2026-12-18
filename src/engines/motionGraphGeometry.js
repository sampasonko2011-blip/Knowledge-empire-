const DEFAULTS = { width: 300, height: 90, padding: 8 };

export function buildGraphPolyline(series, options = {}) {
  if (!Array.isArray(series) || series.length < 2) return [];
  const { width, height, padding } = { ...DEFAULTS, ...options };
  if (![width, height, padding].every(Number.isFinite) ||
      width <= 0 || height <= 0 || padding < 0 ||
      width <= padding * 2 || height <= padding * 2) return [];
  if (!series.every(point => point &&
      Number.isFinite(point.time) && Number.isFinite(point.value))) return [];

  const firstTime = series[0].time;
  const lastTime = series[series.length - 1].time;
  const minValue = Math.min(...series.map(point => point.value));
  const maxValue = Math.max(...series.map(point => point.value));
  const timeSpan = lastTime - firstTime;
  const valueSpan = maxValue - minValue;
  if (timeSpan <= 0) return [];

  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  return series.map(point => ({
    x: padding + ((point.time - firstTime) / timeSpan) * innerWidth,
    y: padding + (valueSpan === 0 ? innerHeight / 2 :
      ((maxValue - point.value) / valueSpan) * innerHeight)
  }));
}
