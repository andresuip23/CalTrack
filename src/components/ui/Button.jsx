export function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'font-medium rounded-md transition-colors flex items-center justify-center gap-2 disabled:opacity-40 text-sm min-h-11 md:min-h-9';

  const variants = {
    primary: 'bg-accent text-bg hover:brightness-110 px-4',
    secondary: 'bg-surface border border-line text-fg hover:border-mute px-4',
    ghost: 'text-mute hover:text-fg px-3',
    // solo icono: objetivo táctil 44px en móvil
    icon: 'text-mute hover:text-fg min-w-11 md:min-w-9 shrink-0',
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
