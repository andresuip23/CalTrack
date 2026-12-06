// Offline, las escrituras de Firestore aplican en la caché local pero su promesa no resuelve hasta que el servidor confirma.
// shortcut: navigator.onLine es true con wifi cautivo (await se cuelga igual), subir a un timeout si pasa.
export function settle(promise) {
  if (navigator.onLine) return promise;
  promise.catch((err) => console.error('Escritura offline rechazada:', err));
  return Promise.resolve();
}
