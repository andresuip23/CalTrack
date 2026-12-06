import { Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';

// Móvil: fijo sobre la nav inferior, a la derecha (pulgar). Escritorio: botón normal.
export function AddButton() {
  const { openAdd } = useApp();
  return (
    <Button
      onClick={() => openAdd()}
      className="fixed z-30 right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] shadow-lg md:static md:w-full md:shadow-none"
    >
      <Plus size={16} /> Añadir
    </Button>
  );
}
