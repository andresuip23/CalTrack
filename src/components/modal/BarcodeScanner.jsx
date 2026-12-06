import { useEffect, useRef, useState } from 'react';
import { Alert } from '../ui/Alert';

const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e'];

// Cámara + BarcodeDetector. Para los tracks siempre al desmontar
export function BarcodeScanner({ onDetect }) {
  const video = useRef(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stream;
    let timer;
    let dead = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      } catch (err) {
        console.error('Error de cámara:', err);
        setError(
          err.name === 'NotAllowedError'
            ? 'Permiso de cámara denegado. Actívalo en el navegador o escribe el código.'
            : 'No se pudo abrir la cámara. Escribe el código.'
        );
        return;
      }
      if (dead) return stream.getTracks().forEach((t) => t.stop());
      video.current.srcObject = stream;
      await video.current.play().catch(() => {});
      const detector = new window.BarcodeDetector({ formats: FORMATS });
      timer = setInterval(async () => {
        try {
          const [hit] = await detector.detect(video.current);
          if (hit && !dead) onDetect(hit.rawValue);
        } catch {
          /* frame no listo: reintenta */
        }
      }, 250);
    })();
    return () => {
      dead = true;
      clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onDetect]);

  if (error) return <Alert tone="error">{error}</Alert>;
  return <video ref={video} muted playsInline className="w-full rounded-md bg-bg max-h-64 object-cover" />;
}
