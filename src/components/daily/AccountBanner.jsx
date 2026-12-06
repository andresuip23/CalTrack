import { useState } from 'react';
import { LogIn, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';

export function AccountBanner() {
  const {
    isAnonymous,
    signInWithGoogle,
    authBusy,
    authError,
    authNotice,
    clearAuthMessages,
  } = useApp();
  const [dismissed, setDismissed] = useState(false);

  const showPrompt = isAnonymous && !dismissed;
  if (!authError && !authNotice && !showPrompt) return null;

  return (
    <div className="space-y-3">
      {authError && <Alert tone="error" onClose={clearAuthMessages}>{authError}</Alert>}
      {authNotice && <Alert onClose={clearAuthMessages}>{authNotice}</Alert>}

      {showPrompt && (
        <div className="bg-surface rounded-md p-3 flex flex-col md:flex-row md:items-center gap-3">
          <p className="text-sm flex-1">
            Tus datos solo están en este navegador. Guárdalos con Google para no perderlos y usarlos en otros dispositivos.
          </p>
          <div className="flex items-center gap-2">
            <Button onClick={signInWithGoogle} disabled={authBusy} className="flex-1 md:flex-none">
              <LogIn size={16} /> {authBusy ? 'Abriendo Google...' : 'Continuar con Google'}
            </Button>
            <Button variant="icon" onClick={() => setDismissed(true)} aria-label="Ocultar aviso">
              <X size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
