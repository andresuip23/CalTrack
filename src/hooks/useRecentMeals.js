import { useState, useEffect, useMemo } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

const MAX_SHOWN = 12;

// Últimas 50 comidas (todas las fechas). recentMeals: sin repetir por nombre; history: crudas.
export function useRecentMeals(uid) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db, 'users', uid, 'meals'), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(
      q,
      (snap) => setHistory(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (error) => {
        console.error('Error al obtener recientes:', error);
        setHistory([]);
      }
    );
  }, [uid]);

  const recentMeals = useMemo(() => {
    const seen = new Set();
    const out = [];
    for (const m of history) {
      const key = String(m.name || '').trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(m);
      if (out.length === MAX_SHOWN) break;
    }
    return out;
  }, [history]);

  return { recentMeals, history };
}
