'use client';

import { useEffect, useState } from 'react';
import { FaStore, FaClock } from 'react-icons/fa';

export default function PublicTenantGuard({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<'active' | 'paused' | 'loading'>('loading');

  useEffect(() => {
    fetch('/api/tenant/status')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStatus(data.tenant.activo ? 'active' : 'paused');
        }
      })
      .catch(() => setStatus('active'));
  }, []);

  if (status === 'loading') return null;

  if (status === 'paused') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200 p-4">
        <div className="max-w-md text-center">
          <FaStore className="w-16 h-16 text-stone-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-stone-700 mb-2">Tienda en Pausa</h1>
          <p className="text-stone-500">
            Esta tienda está siendo actualizada. Por favor, vuelve más tarde o contacta al dueño por sus redes sociales.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}