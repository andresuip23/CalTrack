export function ProgressBar({ value, max, color = 'bg-accent', height = 'h-1' }) {
  const percentage = Math.min(100, Math.max(0, (value / (max || 1)) * 100));
  const over = max > 0 && value > max;

  return (
    <div className={`w-full bg-line rounded-sm overflow-hidden ${height}`}>
      <div
        className={`${over ? 'bg-danger' : color} h-full transition-all duration-500`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
