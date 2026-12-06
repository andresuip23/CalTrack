import { LogIn, LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Alert } from '../ui/Alert';

export function AccountCard() {
  const {
    user,
    isAnonymous,
    signInWithGoogle,
    signOutUser,
    authBusy,
    authError,
    authNotice,
    clearAuthMessages,
  } = useApp();

  const handleSignOut = async () => {
    const ok = window.confirm(
      '¿Cerrar sesión? Tus datos quedan guardados en tu cuenta de Google y los recuperas al volver a entrar.'
    );
    if (!ok) return;
    await signOutUser();
  };

  const initial = (user.displayName || user.email || '?').trim().charAt(0).toUpperCase();

  return (
    <Card className="space-y-4">
      <h3 className="text-sm font-semibold">Cuenta</h3>

      {authError && <Alert tone="error" onClose={clearAuthMessages}>{authError}</Alert>}
      {authNotice && <Alert onClose={clearAuthMessages}>{authNotice}</Alert>}

      {isAnonymous ? (
        <>
          <p className="text-sm">
            Estás usando la app sin cuenta. Tus datos están guardados solo en este navegador:
            si borras los datos del sitio o cambias de dispositivo, los pierdes.
          </p>

          <Button onClick={signInWithGoogle} disabled={authBusy} className="w-full">
            <LogIn size={16} /> {authBusy ? 'Abriendo Google...' : 'Continuar con Google'}
          </Button>

          <p className="text-xs text-mute">
            Si ya usaste la app en otro dispositivo con Google, entra con ese mismo botón y verás tus datos de allá.
            Lo que hayas registrado aquí sin vincular no se combina con esa cuenta.
          </p>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-md"
              />
            ) : (
              <div className="w-10 h-10 rounded-md bg-surface text-accent flex items-center justify-center font-semibold">
                {initial}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {user.displayName || 'Cuenta de Google'}
              </p>
              <p className="text-xs text-mute truncate">{user.email}</p>
            </div>
          </div>

          <p className="text-xs text-mute">
            Tus datos están guardados en tu cuenta y los verás en cualquier dispositivo donde inicies sesión.
          </p>

          <Button variant="secondary" onClick={handleSignOut} className="w-full">
            <LogOut size={16} /> Cerrar sesión
          </Button>
        </>
      )}
    </Card>
  );
}
