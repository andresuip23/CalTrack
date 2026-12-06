import { CalendarDays, Utensils, ChartColumn, Settings } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const navItems = [
  { id: 'daily', label: 'Hoy', icon: CalendarDays },
  { id: 'presets', label: 'Mis comidas', icon: Utensils },
  { id: 'weekly', label: 'Semana', icon: ChartColumn },
  { id: 'settings', label: 'Ajustes', icon: Settings },
];

// Barra inferior en móvil, lateral en escritorio (misma lista)
export function BottomNav() {
  const { activeTab, setActiveTab } = useApp();

  return (
    <nav
      aria-label="Principal"
      className="fixed bottom-0 inset-x-0 z-40 flex bg-bg border-t border-line pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-52 md:flex-col md:gap-1 md:border-t-0 md:border-r md:p-3 md:pt-16"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex-1 md:flex-none flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-3 min-h-14 md:min-h-10 md:px-3 rounded-md text-xs md:text-sm transition-colors ${
              isActive ? 'text-accent md:bg-surface' : 'text-mute hover:text-fg'
            }`}
          >
            <Icon size={18} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
