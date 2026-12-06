import { useApp } from '../../context/AppContext';
import { Chip } from '../ui/Chip';

export function SlotSelector({ label = 'Registrar en' }) {
  const { mealSlots, currentSlotId, setActiveSlotId } = useApp();

  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="flex flex-wrap gap-2">
        {mealSlots.map((slot) => (
          <Chip key={slot.id} active={slot.id === currentSlotId} onClick={() => setActiveSlotId(slot.id)}>
            {slot.name}
          </Chip>
        ))}
      </div>
    </div>
  );
}
