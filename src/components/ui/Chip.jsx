export function Chip({ active = false, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={
        'px-3 min-h-11 md:min-h-8 rounded-md text-sm border transition-colors ' +
        (active ? 'border-accent text-accent' : 'border-line text-fg hover:border-mute') +
        ` ${className}`
      }
      {...props}
    />
  );
}
