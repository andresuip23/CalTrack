import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';

const shift = (str, n) => {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d + n).toLocaleDateString('en-CA');
};

export function DayNav() {
  const { selectedDate, setSelectedDate, todayStr, minDate, isToday } = useApp();

  const [y, m, d] = selectedDate.split('-').map(Number);
  const label = isToday
    ? 'Hoy'
    : selectedDate === shift(todayStr, -1)
      ? 'Ayer'
      : new Date(y, m - 1, d).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div className="flex items-center justify-between border-y border-line">
      <Button variant="icon" aria-label="Día anterior" disabled={selectedDate <= minDate} onClick={() => setSelectedDate(shift(selectedDate, -1))}>
        <ChevronLeft size={18} />
      </Button>
      <span className="text-sm font-medium text-center capitalize">{label}</span>
      <Button variant="icon" aria-label="Día siguiente" disabled={isToday} onClick={() => setSelectedDate(shift(selectedDate, 1))}>
        <ChevronRight size={18} />
      </Button>
    </div>
  );
}
