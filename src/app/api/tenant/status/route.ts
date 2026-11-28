import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import connectDB from '@/app/lib/mongoose';
import TenantModel from '@/app/models/Tenant';



export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req });
    if (!token || !token.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    await connectDB();
    
    const tenantId = (token as any).tenantId;
    const tenant = await TenantModel.findById(tenantId).select('nombre plan status trialEndsAt activo');

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant no encontrado' }, { status: 404 });
    }

    // 🔑 LÓGICA CLAVE: ¿Está vencido el trial?
    const now = new Date();
    const trialExpired = tenant.plan === 'trial' && tenant.trialEndsAt && new Date(tenant.trialEndsAt) < now;
    
    // Si el trial venció y no ha pagado, lo marcamos como "past_due"
    let effectiveStatus = tenant.status;
    if (trialExpired && tenant.activo) {
      effectiveStatus = 'past_due';
    }

    return NextResponse.json({
      success: true,
      tenant: {
        nombre: tenant.nombre,
        plan: tenant.plan,
        status: effectiveStatus,
        trialEndsAt: tenant.trialEndsAt,
        activo: tenant.activo && !trialExpired, // Si venció, se considera "no activo"
        trialExpired: !!trialExpired,
        daysRemaining: tenant.trialEndsAt 
          ? Math.ceil((new Date(tenant.trialEndsAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
          : null,
      }
    });

  } catch (error) {
    console.error('❌ Error obteniendo estado del tenant:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}