const field = 'bg-surface border border-line rounded-md px-3 min-h-11 md:min-h-9 text-base md:text-sm text-fg placeholder:text-mute focus-visible:border-accent';

export function Input({ className = '', ...props }) {
  return <input className={`${field} ${className}`} {...props} />;
}

export function Select({ className = '', ...props }) {
  return <select className={`${field} ${className}`} {...props} />;
}
