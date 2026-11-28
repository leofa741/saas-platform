'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { FaCrown } from 'react-icons/fa';

export default function UpgradePlanButton({ tenantId }: { tenantId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mercadopago/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId, plan: 'basic' })
      });

      const data = await res.json();

      if (data.success && data.initPoint) {
        // Redirigir al usuario a la página de pago de MercadoPago
        window.location.href = data.initPoint;
      } else {
        toast.error('Error al generar el link de pago');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error de conexión con el servidor de pagos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSubscribe}
      disabled={loading}
      className="flex items-center justify-center gap-2 w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <span className="animate-pulse">Generando link de pago...</span>
      ) : (
        <>
          <FaCrown className="w-5 h-5 text-yellow-300" />
          <span>Actualizar a Plan Básico ($5.000/mes)</span>
        </>
      )}
    </button>
  );
}