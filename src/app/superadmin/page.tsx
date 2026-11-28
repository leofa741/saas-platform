'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Swal from 'sweetalert2';
import { FaStore, FaUsers, FaClock, FaPauseCircle, FaPlayCircle, FaExternalLinkAlt, FaSpinner } from 'react-icons/fa';

interface Tenant {
  _id: string;
  nombre: string;
  subdomain: string;
  email: string;
  plan: 'trial' | 'basic' | 'premium';
  status: 'active' | 'past_due' | 'paused' | 'canceled';
  trialEndsAt?: string;
  nextBillingDate?: string;
  activo: boolean;
  createdAt: string;
}

export default function SuperadminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;
    
    // 🔒 Protección: Solo superadmin puede entrar aquí
    if (status === 'unauthenticated' || session?.user?.role !== 'superadmin') {
      Swal.fire({ icon: 'error', title: 'Acceso denegado', text: 'Solo el Superadministrador puede ver esta página.' });
      router.push('/gestion');
      return;
    }

    fetchTenants();
  }, [status, session, router]);


  const fetchTenants = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/superadmin/tenants', {
        headers: { 'Authorization': `Bearer ${session?.user?.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTenants(data.tenants || []);
      }
    } catch (error) {
      console.error('Error cargando tenants:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleToggleStatus = async (tenantId: string, currentActivo: boolean) => {
    const newActivo = !currentActivo;
    const newStatus = newActivo ? 'active' : 'paused';

    setActionLoading(tenantId);
    try {
      const res = await fetch('/api/superadmin/tenants', {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.user?.token}`
        },
        body: JSON.stringify({ tenantId, status: newStatus, activo: newActivo })
      });

      if (res.ok) {
        Swal.fire({ icon: 'success', title: 'Estado actualizado', timer: 1500, showConfirmButton: false });
        fetchTenants(); // Recargar datos
      }
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo actualizar el estado.' });
    } finally {
      setActionLoading(null);
    }
  };

  // 📊 Cálculo de Métricas
  const stats = {
    total: tenants.length,
    active: tenants.filter(t => t.activo && t.status === 'active').length,
    trial: tenants.filter(t => t.plan === 'trial' && t.activo).length,
    paused: tenants.filter(t => !t.activo || t.status === 'paused').length,
  };
  

  // 🎨 Helpers visuales
  const getPlanBadge = (plan: string) => {
    const styles = {
      trial: 'bg-amber-100 text-amber-700 border-amber-200',
      basic: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      premium: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200',
    };
    const labels = { trial: 'Prueba (14 días)', basic: 'Básico', premium: 'Premium' };
    return <span className={`px-2.5 py-1 rounded-full text-xs font-bold border uppercase ${styles[plan as keyof typeof styles]}`}>{labels[plan as keyof typeof labels]}</span>;
  };

  const getStatusBadge = (status: string, activo: boolean) => {
    if (!activo) return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600 border border-gray-200 uppercase">Pausada</span>;
    const styles = { active: 'bg-green-100 text-green-700 border-green-200', past_due: 'bg-red-100 text-red-700 border-red-200' };
    const labels = { active: 'Activa', past_due: 'Pago Pendiente', paused: 'Pausada', canceled: 'Cancelada' };
    return <span className={`px-2.5 py-1 rounded-full text-xs font-bold border uppercase ${styles[status as keyof typeof styles] || 'bg-gray-100'}`}>{labels[status as keyof typeof labels] || status}</span>;
  };

  const getDaysRemaining = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const diff = Math.ceil((new Date(dateString).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return `Venció hace ${Math.abs(diff)} días`;
    if (diff === 0) return 'Vence hoy';
    return `En ${diff} días`;
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <FaSpinner className="animate-spin w-10 h-10 text-rose-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Panel de Superadministrador</h1>
            <p className="text-gray-500 mt-1">Gestión global de todas las tiendas registradas en la plataforma.</p>
          </div>
          <button onClick={() => router.push('/gestion')} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
            ← Volver a mi Panel
          </button>
        </div>

        {/* 📊 Métricas (KPIs) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg"><FaStore className="text-blue-600" /></div>
              <div><p className="text-sm text-gray-500">Total Tiendas</p><p className="text-2xl font-bold text-gray-900">{stats.total}</p></div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg"><FaPlayCircle className="text-green-600" /></div>
              <div><p className="text-sm text-gray-500">Activas (Pagando)</p><p className="text-2xl font-bold text-gray-900">{stats.active}</p></div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg"><FaClock className="text-amber-600" /></div>
              <div><p className="text-sm text-gray-500">En Prueba (Trial)</p><p className="text-2xl font-bold text-gray-900">{stats.trial}</p></div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg"><FaPauseCircle className="text-gray-600" /></div>
              <div><p className="text-sm text-gray-500">Pausadas / Inactivas</p><p className="text-2xl font-bold text-gray-900">{stats.paused}</p></div>
            </div>
          </div>
        </div>

        {/* 📋 Tabla de Tenants */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4">Tienda / Subdominio</th>
                  <th className="px-6 py-4">Dueño (Email)</th>
                  <th className="px-6 py-4 text-center">Plan</th>
                  <th className="px-6 py-4 text-center">Estado</th>
                  <th className="px-6 py-4">Prueba / Próximo Cobro</th>
                  <th className="px-6 py-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tenants.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500">No hay tiendas registradas aún.</td></tr>
                ) : (
                  tenants.map((tenant) => (
                    <tr key={tenant._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">{tenant.nombre}</p>
                        <p className="text-xs text-gray-500">{tenant.subdomain}.tudominio.com.ar</p>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{tenant.email}</td>
                      <td className="px-6 py-4 text-center">{getPlanBadge(tenant.plan)}</td>
                      <td className="px-6 py-4 text-center">{getStatusBadge(tenant.status, tenant.activo)}</td>
                      <td className="px-6 py-4">
                        {tenant.plan === 'trial' ? (
                          <p className={`text-xs font-medium ${getDaysRemaining(tenant.trialEndsAt).includes('Venció') ? 'text-red-600' : 'text-amber-600'}`}>
                            Trial: {getDaysRemaining(tenant.trialEndsAt)}
                          </p>
                        ) : (
                          <p className="text-xs text-gray-500">Cobro: {tenant.nextBillingDate ? new Date(tenant.nextBillingDate).toLocaleDateString() : 'N/A'}</p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a 
                            href={`http://${tenant.subdomain}.localhost:3000`} // 👈 Cambia esto por tu dominio real en producción  href={`https://${tenant.subdomain}.tudominio.com.ar`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Ver tienda"
                          >
                            <FaExternalLinkAlt className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => handleToggleStatus(tenant._id, tenant.activo)}
                            disabled={actionLoading === tenant._id}
                            className={`p-2 rounded-lg transition-colors ${tenant.activo ? 'text-amber-600 hover:bg-amber-50' : 'text-green-600 hover:bg-green-50'}`}
                            title={tenant.activo ? 'Pausar tienda' : 'Activar tienda'}
                          >
                            {actionLoading === tenant._id ? <FaSpinner className="animate-spin w-4 h-4" /> : (tenant.activo ? <FaPauseCircle className="w-5 h-5" /> : <FaPlayCircle className="w-5 h-5" />)}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}