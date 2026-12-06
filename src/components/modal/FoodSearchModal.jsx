import React, { useState } from 'react';
import { Search, X, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { MAX_NAME, MAX_KCAL, MAX_MACRO } from '../daily/MealForm';

export function FoodSearchModal() {
  const { isSearchOpen, setIsSearchOpen, handleAddMeal } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);
  const [grams, setGrams] = useState(100);
  const [error, setError] = useState('');

  if (!isSearchOpen) return null;

  const closeModal = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setResults([]);
    setSearched(false);
    setSelectedFood(null);
    setGrams(100);
    setError('');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setSearched(false);
    setError('');
    try {
      const apiKey = import.meta.env.VITE_USDA_API_KEY || 'DEMO_KEY';
      const res = await fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${apiKey}` +
          `&query=${encodeURIComponent(searchQuery)}` +
          `&dataType=Foundation,SR%20Legacy` +
          `&pageSize=10`
      );
      if (!res.ok) {
        setError(
          res.status === 429
            ? 'Límite de búsquedas alcanzado. Espera un rato e inténtalo de nuevo.'
            : 'No se pudo buscar el alimento. Inténtalo de nuevo.'
        );
        setResults([]);
        return;
      }
      const data = await res.json();

      const parsed = (data.foods || []).map((food) => {
        const getNutrient = (...ids) => {
          for (const id of ids) {
            const n = food.foodNutrients?.find((item) => item.nutrientId === id);
            if (n) return n.value;
          }
          return 0;
        };

        return {
          id: food.fdcId,
          name: food.description,
          // 1008 = energía en kcal; 2047/2048 son alternativas que usan algunos alimentos
          calories: getNutrient(1008, 2047, 2048),
          protein: getNutrient(1003),
          carbs: getNutrient(1005),
          fats: getNutrient(1004),
        };
      });

      setResults(parsed);
    } catch (err) {
      console.error('Error al buscar en USDA:', err);
      setError('No se pudo buscar el alimento. Revisa tu conexión e inténtalo de nuevo.');
      setResults([]);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  const calculateMacros = (food, g) => {
    const factor = (Number(g) || 0) / 100;
    const r1 = (n) => Math.round(n * factor * 10) / 10;
    return {
      calories: Math.round(food.calories * factor),
      protein: r1(food.protein),
      carbs: r1(food.carbs),
      fats: r1(food.fats),
    };
  };

  const isTooHigh = (c) => c.calories > MAX_KCAL || [c.protein, c.carbs, c.fats].some((n) => n > MAX_MACRO);

  const onConfirm = async () => {
    if (!selectedFood || !(grams > 0)) return;

    const computed = calculateMacros(selectedFood, grams);
    if (isTooHigh(computed)) return;

    try {
      const suffix = ` (${grams}g)`;
      await handleAddMeal({
        name: selectedFood.name.slice(0, MAX_NAME - suffix.length) + suffix,
        calories: computed.calories,
        protein: computed.protein,
        carbs: computed.carbs,
        fats: computed.fats,
      });
      closeModal();
    } catch (err) {
      console.error('Error al añadir la comida:', err);
      setError('No se pudo añadir la comida. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-100">Buscar Alimento (USDA)</h3>
          <Button variant="ghost" onClick={closeModal} className="p-1">
            <X size={20} />
          </Button>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            type="text"
            placeholder="Ej. egg whole raw, chicken breast, oatmeal..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" disabled={loading}>
            <Search size={18} />
          </Button>
        </form>

        <p className="text-xs text-slate-500">
          Busca en inglés para mejores resultados. Valores por cada 100 g.
        </p>

        {loading && <p className="text-center text-xs text-slate-500 py-4">Buscando alimento...</p>}

        {error && <p className="text-xs text-red-400">{error}</p>}

        {!loading && searched && !error && results.length === 0 && !selectedFood && (
          <p className="text-center text-xs text-slate-500 py-4">
            Sin resultados. Prueba con otro término en inglés.
          </p>
        )}

        {!selectedFood ? (
          <div className="space-y-2">
            {results.map((food) => (
              <div
                key={food.id}
                onClick={() => setSelectedFood(food)}
                className="p-3 bg-slate-950 border border-slate-800 hover:border-emerald-500/50 rounded-xl cursor-pointer transition-colors"
              >
                <p className="font-semibold text-sm text-slate-200">{food.name}</p>
                <p className="text-xs text-slate-400 mt-1">
                  100g = {Math.round(food.calories)} kcal | P: {food.protein.toFixed(1)}g | C: {food.carbs.toFixed(1)}g | G: {food.fats.toFixed(1)}g
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
            <h4 className="font-bold text-sm text-emerald-400">{selectedFood.name}</h4>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Cantidad en gramos (g):</label>
              <Input
                type="number"
                min="1"
                value={grams}
                onChange={(e) => setGrams(Number(e.target.value))}
                className="w-full"
              />
            </div>

            {(() => {
              const computed = calculateMacros(selectedFood, grams);
              return (
                <>
                {isTooHigh(computed) && (
                  <p className="text-xs text-red-400">
                    Cantidad demasiado alta (máximo {MAX_KCAL} kcal y {MAX_MACRO} g por macro). Reduce los gramos.
                  </p>
                )}
                <div className="text-xs text-slate-300 flex justify-between bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <span><strong>{computed.calories}</strong> kcal</span>
                  <span>P: {computed.protein}g</span>
                  <span>C: {computed.carbs}g</span>
                  <span>G: {computed.fats}g</span>
                </div>
                </>
              );
            })()}

            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setSelectedFood(null)} className="flex-1 border border-slate-800">
                Atrás
              </Button>
              <Button onClick={onConfirm} disabled={!(grams > 0) || isTooHigh(calculateMacros(selectedFood, grams))} className="flex-1">
                <Plus size={16} /> Añadir
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}