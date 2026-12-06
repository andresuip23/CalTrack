import { useState, useEffect } from 'react';
import { collection, addDoc, deleteDoc, doc, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { settle } from '../lib/write';

export function useWorkouts(uid, date) {
  const [data, setData] = useState({ date: null, list: [] });

  useEffect(() => {
    if (!uid || !date) return;

    const q = query(
      collection(db, 'users', uid, 'workouts'),
      where('date', '==', date)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setData({ date, list });
      },
      (error) => {
        console.error('Error al obtener entrenamientos:', error);
        setData({ date, list: [] });
      }
    );

    return () => unsubscribe();
  }, [uid, date]);

  const addWorkout = async (data) => {
    if (!uid) return;
    await settle(addDoc(collection(db, 'users', uid, 'workouts'), {
      ...data,
      date: date,
      createdAt: new Date(),
    }));
  };

  const deleteWorkout = async (id) => {
    if (!uid) return;
    await settle(deleteDoc(doc(db, 'users', uid, 'workouts', id)));
  };

  const loading = data.date !== date;
  const workouts = loading ? [] : data.list;

  return { workouts, loading, addWorkout, deleteWorkout };
}