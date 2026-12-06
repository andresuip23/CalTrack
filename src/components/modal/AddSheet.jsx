import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Plus, Check, ScanLine } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Chip } from '../ui/Chip';
import { Alert } from '../ui/Alert';
import { ManualEntry } from './ManualEntry';
import { BarcodeScanner } from './BarcodeScanner';
import { MAX_NAME, MAX_KCAL, MAX_MACRO } from '../../lib/limits';
import { filterByName, parseQuickKcal, scalePortion } from '../../lib/addSearch';
import { parseBarcode, canScan, searchOff, fetchOffProduct, offKey } from '../../lib/off';

const MAX_ROWS = 8;
const PORTIONS = [0.5, 1.5, 2];

async function fetchUsda(q) {
  const apiKey = import.meta.env.VITE_USDA_API_KEY || 'DEMO_KEY';
  let res;
  try {
    res = await fetch(
      `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${apiKey}` +
        `&query=${encodeURIComponent(q)}` +
        `&dataType=Foundation,SR%20Legacy` +
        `&pageSize=10`
    );
  } catch (err) {
    console.error('Error al buscar en USDA:', err);
    throw new Error('No se pudo buscar el alimento. Revisa tu conexión e inténtalo de nuevo.', { cause: err });
  }
  if (!res.ok) {
    throw new Error(
      res.status === 429
        ? 'Límite de búsquedas alcanzado. Espera un rato e inténtalo de nuevo.'
        : 'No se pudo buscar el alimento. Inténtalo de nuevo.'
    );
  }
  const data = await res.json();
  return (data.foods || []).map((food) => {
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
}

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

// Fila de preset/reciente: tocar = ×1; botones = porción
function MealRow({ meal, onAdd }) {
  return (
    <div className="flex items-center gap-1 py-1">
      <button
        type="button"
        onClick={() => onAdd(1)}
        className="min-w-0 flex-1 text-left py-2 hover:text-accent transition-colors"
      >
        <p className="text-sm truncate">{meal.name}</p>
        <p className="num text-xs text-mute">
          {Math.round(Number(meal.calories || 0))} kcal · P {Math.round(Number(meal.protein || 0) * 10) / 10} · C{' '}
          {Math.round(Number(meal.carbs || 0) * 10) / 10} · G {Math.round(Number(meal.fats || 0) * 10) / 10}
        </p>
      </button>
      {PORTIONS.map((f) => (
        <Chip key={f} onClick={() => onAdd(f)} className="px-2 text-xs num" aria-label={`Añadir ×${f}`}>
          ×{f}
        </Chip>
      ))}
    </div>
  );
}

// Fila de alimento por 100 g (USDA / OFF)
function FoodRow({ food, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(food)}
      className="block w-full text-left py-3 hover:text-accent transition-colors"
    >
      <p className="text-sm">{food.name}</p>
      <p className="num text-xs text-mute">
        100g = {Math.round(food.calories)} kcal · P {food.protein.toFixed(1)} · C {food.carbs.toFixed(1)} · G {food.fats.toFixed(1)}
      </p>
    </button>
  );
}

function Section({ title, children }) {
  return (
    <section>
      <span className="field-label">{title}</span>
      <div className="divide-y divide-line">{children}</div>
    </section>
  );
}

function SheetBody() {
  const { addSheet, closeAdd, handleAddMeal, mealSlots, currentSlotId, presets, recentMeals } = useApp();

  const [slot, setSlot] = useState(addSheet.slotId ?? currentSlotId);
  const [q, setQ] = useState('');
  const [manual, setManual] = useState(false);
  const [usda, setUsda] = useState({ q: '', foods: [], error: '' });
  const [selectedFood, setSelectedFood] = useState(null);
  const [grams, setGrams] = useState(100);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const lastQ = useRef(null);
  const [off, setOff] = useState({ k: '', foods: [], error: '' });
  const offCache = useRef(new Map());
  const offCtrl = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [bc, setBc] = useState(null); // { code, loading?, error? } | null

  const query = q.trim();
  const quick = parseQuickKcal(query);
  const onlyDigits = /^\d+$/.test(query);
  const needsUsda = query.length >= 3 && !onlyDigits;
  const barcode = parseBarcode(query);
  const offKeyNow = offKey(query);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeAdd();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [closeAdd]);

  const runUsda = async (text) => {
    if (lastQ.current === text) return;
    lastQ.current = text;
    try {
      setUsda({ q: text, foods: await fetchUsda(text), error: '' });
    } catch (err) {
      lastQ.current = null;
      setUsda({ q: text, foods: [], error: err.message });
    }
  };

  useEffect(() => {
    if (!needsUsda) return;
    const t = setTimeout(() => runUsda(query), 400);
    return () => clearTimeout(t);
  }, [query, needsUsda]);

  // OFF limita ~10 peticiones/min: pausa de 1 s, caché por query y se cancela la petición vieja
  const runOff = async (text) => {
    const k = offKey(text);
    offCtrl.current?.abort();
    const hit = offCache.current.get(k);
    if (hit) return setOff({ k, ...hit });
    const ctrl = new AbortController();
    offCtrl.current = ctrl;
    try {
      const foods = await searchOff(text, ctrl.signal);
      offCache.current.set(k, { foods, error: '' });
      setOff({ k, foods, error: '' });
    } catch (err) {
      if (err.name !== 'AbortError') setOff({ k, foods: [], error: err.message });
    }
  };

  useEffect(() => {
    if (!needsUsda) return;
    const t = setTimeout(() => runOff(query), 1000);
    return () => clearTimeout(t);
  }, [query, needsUsda]);

  useEffect(() => () => offCtrl.current?.abort(), []);

  const lookupBarcode = async (code) => {
    setScanning(false);
    setBc({ code, loading: true });
    offCtrl.current?.abort();
    const ctrl = new AbortController();
    offCtrl.current = ctrl;
    try {
      const food = await fetchOffProduct(code, ctrl.signal);
      if (!food) return setBc({ code, error: 'Producto no encontrado.' });
      setBc(null);
      setGrams(100);
      setSelectedFood(food);
    } catch (err) {
      if (err.name !== 'AbortError') setBc({ code, error: err.message });
    }
  };
  const onDetect = useCallback((code) => lookupBarcode(code), []);

  const finish = (name) => {
    setDone(name);
    setTimeout(closeAdd, 700);
  };

  const commit = async (data) => {
    setError('');
    try {
      await handleAddMeal({ ...data, slot });
      finish(data.name);
    } catch (err) {
      console.error('Error al añadir la comida:', err);
      setError('No se pudo añadir la comida. Inténtalo de nuevo.');
    }
  };

  const addPortion = (meal, factor) => {
    const data = scalePortion(meal, factor);
    if (!data) return setError(`Porción demasiado alta (máximo ${MAX_KCAL} kcal y ${MAX_MACRO} g por macro).`);
    commit(data);
  };

  const addQuick = () => commit({ name: 'Calorías rápidas', calories: quick, protein: 0, carbs: 0, fats: 0 });

  const onSubmit = (e) => {
    e.preventDefault();
    if (barcode) lookupBarcode(barcode);
    else if (quick) addQuick();
    else if (needsUsda) {
      runUsda(query);
      runOff(query);
    }
  };

  const onConfirmFood = () => {
    if (!selectedFood || !(grams > 0)) return;
    const computed = calculateMacros(selectedFood, grams);
    if (isTooHigh(computed)) return;
    const suffix = ` (${grams}g)`;
    commit({ ...computed, name: selectedFood.name.slice(0, MAX_NAME - suffix.length) + suffix });
  };

  const recents = filterByName(recentMeals, query).slice(0, MAX_ROWS);
  const mine = filterByName(presets, query).slice(0, MAX_ROWS);
  const usdaLoading = needsUsda && usda.q !== query;
  const usdaHere = needsUsda && usda.q === query;
  const offLoading = needsUsda && off.k !== offKeyNow;
  const offHere = needsUsda && off.k === offKeyNow;
  const noLocal = query && !recents.length && !mine.length;

  const computed = selectedFood && calculateMacros(selectedFood, grams);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-end md:items-center justify-center md:p-4 z-50">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Añadir comida"
        className="bg-surface border border-line w-full md:max-w-lg rounded-t-lg md:rounded-md p-4 space-y-4 max-h-[85dvh] overflow-y-auto pb-[calc(1rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold">Añadir</h3>
          <Button variant="icon" onClick={closeAdd} aria-label="Cerrar">
            <X size={18} />
          </Button>
        </div>

        {done ? (
          <p className="flex items-center justify-center gap-2 py-8 text-sm">
            <Check size={16} className="text-accent" /> Añadido: {done}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {mealSlots.map((s) => (
                <Chip key={s.id} active={s.id === slot} onClick={() => setSlot(s.id)}>
                  {s.name}
                </Chip>
              ))}
            </div>

            {error && <Alert tone="error" onClose={() => setError('')}>{error}</Alert>}

            {manual ? (
              <>
                <ManualEntry slot={slot} onAdded={finish} />
                <Button variant="ghost" className="w-full" onClick={() => setManual(false)}>
                  Volver a buscar
                </Button>
              </>
            ) : selectedFood ? (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">{selectedFood.name}</h4>
                <div>
                  <label className="field-label">Cantidad (g)</label>
                  <Input
                    type="number"
                    min="1"
                    value={grams}
                    onChange={(e) => setGrams(Number(e.target.value))}
                    className="w-full num bg-bg"
                  />
                </div>
                {isTooHigh(computed) && (
                  <Alert tone="error">
                    Cantidad demasiado alta (máximo {MAX_KCAL} kcal y {MAX_MACRO} g por macro). Reduce los gramos.
                  </Alert>
                )}
                <div className="num text-sm flex justify-between border-y border-line py-2">
                  <span><strong className="text-accent">{computed.calories}</strong> kcal</span>
                  <span className="text-mute">P {computed.protein}</span>
                  <span className="text-mute">C {computed.carbs}</span>
                  <span className="text-mute">G {computed.fats}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => setSelectedFood(null)} className="flex-1">
                    Atrás
                  </Button>
                  <Button onClick={onConfirmFood} disabled={!(grams > 0) || isTooHigh(computed)} className="flex-1">
                    <Plus size={16} /> Añadir
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <form onSubmit={onSubmit}>
                  <Input
                    autoFocus
                    type="text"
                    placeholder="Busca o escribe kcal (ej. 350)"
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setBc(null);
                    }}
                    className="w-full bg-bg"
                    aria-label="Buscar comida"
                  />
                </form>

                {canScan() && (
                  <Button variant="secondary" className="w-full" onClick={() => setScanning((v) => !v)}>
                    <ScanLine size={16} /> {scanning ? 'Cancelar escaneo' : 'Escanear'}
                  </Button>
                )}
                {scanning && <BarcodeScanner onDetect={onDetect} />}

                {barcode && (
                  <button
                    type="button"
                    onClick={() => lookupBarcode(barcode)}
                    className="w-full text-left border border-accent text-accent rounded-md px-3 min-h-11 text-sm num"
                  >
                    Buscar código {barcode}
                  </button>
                )}
                {bc?.loading && <p className="text-xs text-mute">Buscando código {bc.code}...</p>}
                {bc?.error && (
                  <Alert tone="error">
                    {bc.error}{' '}
                    <button type="button" className="underline" onClick={() => setManual(true)}>
                      Entrada manual
                    </button>
                  </Alert>
                )}

                {quick && (
                  <button
                    type="button"
                    onClick={addQuick}
                    className="w-full text-left border border-accent text-accent rounded-md px-3 min-h-11 text-sm num"
                  >
                    Añadir {quick} kcal
                  </button>
                )}
                {onlyDigits && !quick && !barcode && (
                  <p className="text-xs text-mute">Escribe entre 1 y {MAX_KCAL} kcal.</p>
                )}

                {recents.length > 0 && (
                  <Section title="Recientes">
                    {recents.map((m) => <MealRow key={m.id} meal={m} onAdd={(f) => addPortion(m, f)} />)}
                  </Section>
                )}
                {mine.length > 0 && (
                  <Section title="Mis comidas">
                    {mine.map((m) => <MealRow key={m.id} meal={m} onAdd={(f) => addPortion(m, f)} />)}
                  </Section>
                )}

                {needsUsda && (
                  <Section title="USDA (en inglés, por 100 g)">
                    {usdaLoading && <p className="text-xs text-mute py-3">Buscando alimento...</p>}
                    {usdaHere && usda.error && <Alert tone="error">{usda.error}</Alert>}
                    {usdaHere && !usda.error && usda.foods.length === 0 && (
                      <p className="text-xs text-mute py-3">Sin resultados. Prueba con otro término en inglés.</p>
                    )}
                    {usdaHere && usda.foods.map((food) => <FoodRow key={food.id} food={food} onSelect={setSelectedFood} />)}
                  </Section>
                )}

                {needsUsda && (
                  <Section title="Open Food Facts (por 100 g)">
                    {offLoading && <p className="text-xs text-mute py-3">Buscando en Open Food Facts...</p>}
                    {offHere && off.error && <Alert tone="error">{off.error}</Alert>}
                    {offHere && !off.error && off.foods.length === 0 && (
                      <p className="text-xs text-mute py-3">Sin resultados en Open Food Facts.</p>
                    )}
                    {offHere && off.foods.map((food) => <FoodRow key={food.id} food={food} onSelect={setSelectedFood} />)}
                  </Section>
                )}

                {noLocal && !needsUsda && !onlyDigits && (
                  <p className="text-xs text-mute">Sin coincidencias en tus comidas. Escribe 3+ letras para buscar en USDA.</p>
                )}

                <Button variant="secondary" className="w-full" onClick={() => setManual(true)}>
                  Entrada manual
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// Se monta solo abierto: así el estado interno se reinicia en cada apertura
export function AddSheet() {
  const { addSheet } = useApp();
  return addSheet ? <SheetBody /> : null;
}
