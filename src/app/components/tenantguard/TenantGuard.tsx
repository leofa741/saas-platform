'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { FaExclamationTriangle, FaCrown, FaClock } from 'react-icons/fa';

interface TenantStatus {
  nombre: string;
  plan: string;
  status: string;
  trialExpired: boolean;
  daysRemaining: number | null;
  activo: boolean;
}

export default function TenantGuard({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [status, setStatus] = useState<TenantStatus | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (!session?.user?.token) return;
    
    fetch('/api/tenant/status', {
      headers: { 'Authorization': `Bearer ${session.user.token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStatus(data.tenant);
          // Mostrar banner si está próximo a vencer (3 días o menos) o ya venció
          if (data.tenant.trialExpired || (data.tenant.daysRemaining !== null && data.tenant.daysRemaining <= 3)) {
            setShowBanner(true);
          }
        }
      })
      .catch(err => console.error('Error checking tenant status:', err));
  }, [session]);

  // 🚫 SI EL TRIAL VENCIÓ: Bloquear el acceso al panel completo
  if (status?.trialExpired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-rose-50 p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-amber-200">
          <div className="w-20 h-20 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-6">
            <FaExclamationTriangle className="w-10 h-10 text-amber-600" />
          </div>
          <h1 className="text-2xl font-bold text-stone-800 mb-3">Tu período de prueba ha terminado</h1>
          <p className="text-stone-600 mb-6 leading-relaxed">
            Hola, tu tienda <strong>{status.nombre}</strong> estuvo activa durante 14 días de prueba. 
            Para seguir disfrutando de todas las funcionalidades, elige un plan y continúa creciendo con nosotros.
          </p>
          <button className="w-full py-4 bg-gradient-to-r from-rose-500 to-pink-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2">
            <FaCrown className="w-5 h-5" />
            Elegir mi Plan
          </button>
          <p className="text-xs text-stone-400 mt-4">¿Necesitas ayuda? Escríbenos por WhatsApp</p>
        </div>
      </div>
    );
  }

  // ⚠️ SI ESTÁ PRÓXIMO A VENCER: Mostrar banner amarillo arriba
  return (
    <>
      {showBanner && status && !status.trialExpired && (
        <div className="bg-gradient-to-r from-amber-100 to-amber-50 border-b-2 border-amber-300 px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-50 shadow-sm">
          <div className="flex items-center gap-3">
            <FaClock className="text-amber-600 w-5 h-5 flex-shrink-0" />
            <p className="text-sm text-amber-900 font-medium">
              {status.daysRemaining === 0 
                ? '⚠️ Tu prueba termina HOY. ¡Actualiza tu plan para no perder acceso!' 
                : `⏰ Tu prueba termina en ${status.daysRemaining} día${status.daysRemaining === 1 ? '' : 's'}. ¡No te quedes sin tu tienda!`}
            </p>
          </div>
          <button className="px-4 py-1.5 bg-amber-600 text-white text-xs font-bold rounded-lg hover:bg-amber-700 transition-colors whitespace-nowrap">
            Actualizar
          </button>
        </div>
      )}
      {children}
    </>
  );
}