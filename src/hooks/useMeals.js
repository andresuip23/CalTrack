import { useState, useEffect } from 'react';
import { collection, addDoc, writeBatch, updateDoc, deleteDoc, doc, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { settle } from '../lib/write';

export function useMeals(uid, date) {
  // Guarda para qué día son los datos: al cambiar de día, loading vuelve a true sin setState en el efecto
  const [data, setData] = useState({ date: null, list: [] });

  useEffect(() => {
    if (!uid || !date) return;

    const q = query(
      collection(db, 'users', uid, 'meals'),
      where('date', '==', date)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      fetched.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setData({ date, list: fetched });
    }, (error) => {
      console.error('Error al obtener comidas:', error);
      setData({ date, list: [] });
    });

    return () => unsubscribe();
  }, [uid, date]);

  const addMeal = async (mealData) => {
    if (!uid) return;
    await settle(addDoc(collection(db, 'users', uid, 'meals'), {
      ...mealData,
      date: date,
      createdAt: new Date()
    }));
  };

  // Todas o ninguna (batch atómico)
  const addMeals = async (list) => {
    if (!uid || list.length === 0) return;
    const batch = writeBatch(db);
    const createdAt = new Date();
    list.forEach(({ name, calories, protein, carbs, fats, slot }) => {
      batch.set(doc(collection(db, 'users', uid, 'meals')), {
        name, calories, protein, carbs, fats, slot, date, createdAt
      });
    });
    await settle(batch.commit());
  };

  // Nunca toca date ni createdAt (las reglas lo exigen)
  const updateMeal = async (id, { name, calories, protein, carbs, fats, slot }) => {
    if (!uid) return;
    await settle(updateDoc(doc(db, 'users', uid, 'meals', id), { name, calories, protein, carbs, fats, slot }));
  };

  const deleteMeal = async (id) => {
    if (!uid) return;
    await settle(deleteDoc(doc(db, 'users', uid, 'meals', id)));
  };

  const loading = data.date !== date;
  const meals = loading ? [] : data.list;

  return { meals, loading, addMeal, addMeals, updateMeal, deleteMeal };
}