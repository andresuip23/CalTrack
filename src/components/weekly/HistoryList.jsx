import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';

export function HistoryList() {
  const { weeklyLogs } = useApp();

  const sortedLogs = [...weeklyLogs].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <Card>
      <h2 className="text-sm font-semibold mb-2">Historial diario</h2>
      <div className="divide-y divide-line">
        {sortedLogs.map((log) => (
          <div key={log.id} className="flex justify-between items-baseline py-2">
            <div>
              <span className="num text-sm">{log.date}</span>
              <span className="num text-xs text-mute"> · {log.weight || '--'} kg</span>
            </div>
            <span className="num text-sm">{log.calories} kcal</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
