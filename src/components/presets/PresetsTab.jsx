import { useState } from 'react';
import { Plus, Pencil, Trash2, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { SlotSelector } from '../daily/SlotSelector';
import { MAX_NAME, MAX_KCAL, MAX_MACRO } from '../daily/MealForm';

const EMPTY_FORM = { name: '', calories: '', protein: '', carbs: '', fats: '' };
const fmt = (n) => Math.round(Number(n || 0) * 10) / 10;

export function PresetsTab() {
  const {
    presets,
    loadingPresets,
    addPreset,
    updatePreset,
    deletePreset,
    handleAddMeal,
    mealSlots,
    currentSlotId,
  } = useApp();

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [addedId, setAddedId] = useState(null);
  const [error, setError] = useState('');

  const currentSlot = mealSlots.find((s) => s.id === currentSlotId);

  const setField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const nums = [form.calories, form.protein, form.carbs, form.fats].map((v) => Number(v || 0));
  const validationError =
    form.name.trim().length > MAX_NAME
      ? `El nombre es muy largo (máximo ${MAX_NAME} caracteres).`
      : nums.some((n) => !Number.isFinite(n) || n < 0)
        ? 'Los valores no pueden ser negativos.'
        : nums[0] > MAX_KCAL || nums.slice(1).some((n) => n > MAX_MACRO)
          ? `Valor demasiado alto (máximo ${MAX_KCAL} kcal y ${MAX_MACRO} g por macro).`
          : '';

  const canSave = form.name.trim() !== '' && form.calories !== '' && !validationError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSave) return;

    const data = {
      name: form.name.trim(),
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fats: Number(form.fats) || 0,
    };

    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await updatePreset(editingId, data);
      } else {
        await addPreset(data);
      }
      resetForm();
    } catch (err) {
      console.error('Error al guardar comida preestablecida:', err);
      setError('No se pudo guardar la comida. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (preset) => {
    setEditingId(preset.id);
    setForm({
      name: preset.name || '',
      calories: String(preset.calories ?? ''),
      protein: String(preset.protein ?? ''),
      carbs: String(preset.carbs ?? ''),
      fats: String(preset.fats ?? ''),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (preset) => {
    if (!window.confirm(`¿Borrar "${preset.name}"?`)) return;
    setError('');
    try {
      await deletePreset(preset.id);
      if (editingId === preset.id) resetForm();
    } catch (err) {
      console.error('Error al borrar comida preestablecida:', err);
      setError('No se pudo borrar la comida. Inténtalo de nuevo.');
    }
  };

  const handleRegister = async (preset) => {
    setError('');
    try {
      await handleAddMeal({
        name: preset.name,
        calories: preset.calories,
        protein: preset.protein,
        carbs: preset.carbs,
        fats: preset.fats,
      });
      setAddedId(preset.id);
      setTimeout(() => setAddedId((cur) => (cur === preset.id ? null : cur)), 1500);
    } catch (err) {
      console.error('Error al registrar la comida:', err);
      setError('No se pudo añadir la comida. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-x-10 gap-y-6 items-start">
      <div className="space-y-6">
        <SlotSelector label="Las comidas que registres desde aquí irán a" />

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-sm font-semibold">
              {editingId ? 'Editar comida' : 'Crear comida'}
            </h3>

            <div>
              <label className="field-label">Nombre</label>
              <Input
                type="text"
                placeholder="Ej. Avena con banano"
                value={form.name}
                onChange={setField('name')}
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="field-label">Calorías (kcal)</label>
                <Input type="number" min="0" value={form.calories} onChange={setField('calories')} className="w-full num" />
              </div>
              <div>
                <label className="field-label">Proteína (g)</label>
                <Input type="number" min="0" step="0.1" value={form.protein} onChange={setField('protein')} className="w-full num" />
              </div>
              <div>
                <label className="field-label">Carbohidratos (g)</label>
                <Input type="number" min="0" step="0.1" value={form.carbs} onChange={setField('carbs')} className="w-full num" />
              </div>
              <div>
                <label className="field-label">Grasas (g)</label>
                <Input type="number" min="0" step="0.1" value={form.fats} onChange={setField('fats')} className="w-full num" />
              </div>
            </div>

            {validationError && <p className="text-sm text-danger">{validationError}</p>}

            <div className="flex gap-2">
              {editingId && (
                <Button type="button" variant="secondary" onClick={resetForm} className="flex-1">
                  Cancelar
                </Button>
              )}
              <Button type="submit" disabled={!canSave || saving} className="flex-1">
                <Plus size={16} /> {editingId ? 'Guardar cambios' : 'Guardar comida'}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <Card>
        <h3 className="text-sm font-semibold mb-2">Mis comidas</h3>

        {error && <p className="text-sm text-danger">{error}</p>}

        {loadingPresets && (
          <p className="text-center text-xs text-mute py-4">Cargando...</p>
        )}

        {!loadingPresets && presets.length === 0 && (
          <p className="text-center text-sm text-mute py-6">
            Aún no has creado comidas. Crea la primera con el formulario.
          </p>
        )}

        <div className="divide-y divide-line">
          {presets.map((preset) => (
            <div key={preset.id} className="flex items-center gap-1 py-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm truncate">{preset.name}</p>
                <p className="num text-xs text-mute">
                  {Math.round(Number(preset.calories || 0))} kcal · P {fmt(preset.protein)} · C {fmt(preset.carbs)} · G {fmt(preset.fats)}
                </p>
              </div>
              <Button variant="icon" onClick={() => startEdit(preset)} aria-label="Editar">
                <Pencil size={16} />
              </Button>
              <Button variant="icon" className="hover:text-danger" onClick={() => handleDelete(preset)} aria-label="Borrar">
                <Trash2 size={16} />
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleRegister(preset)}
                aria-label={`Añadir ${preset.name} a ${currentSlot?.name || 'hoy'}`}
              >
                {addedId === preset.id ? (
                  <>
                    <Check size={16} className="text-accent" /> Añadido
                  </>
                ) : (
                  <>
                    <Plus size={16} /> Añadir
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
