'use client';

import UpgradePlanButton from '@/app/components/upgradeplan/UpgradePlanButton';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';


import { FaCrown, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

export default function SuscripcionPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tenantData, setTenantData] = useState<any>(null);

  // 1. Proteger la ruta: Solo usuarios logueados con tenantId pueden entrar
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && session?.user) {
      // Aquí podrías hacer un fetch a /api/tenant/status para obtener el estado real
      // Por ahora, usamos los datos de la sesión para simplificar
      setTenantData({
        plan: (session.user as any).plan || 'trial',
        tenantId: (session.user as any).tenantId,
        status: (session.user as any).status || 'active'
      });
    }
  }, [status, session, router]);

  if (status === 'loading' || !tenantData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Suscripción y Facturación</h1>
          <p className="text-gray-500 mt-1">Administra el plan de tu tienda y tus métodos de pago.</p>
        </div>

        {/* Tarjeta del Plan Actual */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-gray-900 capitalize">
                  Plan {tenantData.plan === 'trial' ? 'de Prueba' : tenantData.plan}
                </h2>
                {tenantData.plan === 'trial' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                    <FaExclamationTriangle className="w-3 h-3" /> Trial
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <FaCheckCircle className="w-3 h-3" /> Activo
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500">
                {tenantData.plan === 'trial' 
                  ? 'Estás usando la versión de prueba. Actualiza tu plan para desbloquear todas las funciones y quitar las limitaciones.' 
                  : 'Tu tienda está activa y funcionando con todas las funciones habilitadas.'}
              </p>
            </div>

            {/* 👈 AQUÍ ES DONDE SE USA EL COMPONENTE */}
            {tenantData.plan === 'trial' && tenantData.tenantId && (
              <div className="w-full sm:w-auto min-w-[280px]">
                <UpgradePlanButton tenantId={tenantData.tenantId} />
              </div>
            )}
          </div>

          {/* Características del Plan (Visual) */}
          <div className="mt-8 pt-8 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
              Tu plan incluye:
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <FaCheckCircle className="text-green-500 w-4 h-4" /> Productos y diseños ilimitados
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <FaCheckCircle className="text-green-500 w-4 h-4" /> Soporte por WhatsApp prioritario
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <FaCheckCircle className="text-green-500 w-4 h-4" /> Dominio personalizado (subdominio)
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <FaCheckCircle className="text-green-500 w-4 h-4" /> Panel de administración completo
              </li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}