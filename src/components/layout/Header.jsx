import { useApp } from '../../context/AppContext';

export function Header() {
  const { todayStr } = useApp();

  return (
    <header className="flex justify-between items-baseline">
      <h1 className="text-base font-semibold tracking-tight">CalTracker</h1>
      <span className="num text-xs text-mute">{todayStr}</span>
    </header>
  );
}
