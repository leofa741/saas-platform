import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import connectDB from '@/app/lib/mongoose';
import TenantModel from '@/app/models/Tenant';


// ✅ GET: Obtener todos los tenants (Solo Superadmin)
export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req });
    if (!token || token.role !== 'superadmin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    await connectDB();
    
    // Obtenemos todos los tenants, ordenados por los más recientes primero
    const tenants = await TenantModel.find({})
      .sort({ createdAt: -1 })
      .select('nombre subdomain email plan status trialEndsAt nextBillingDate activo createdAt')
      .lean();

    return NextResponse.json({ success: true, tenants });
  } catch (error) {
    console.error('❌ Error obteniendo tenants:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}



// ✅ PATCH: Cambiar estado o activar/pausar un tenant (Solo Superadmin)
export async function PATCH(req: NextRequest) {
  try {
    const token = await getToken({ req });
    if (!token || token.role !== 'superadmin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    await connectDB();
    const body = await req.json();
    const { tenantId, status, activo } = body;

    const updatedTenant = await TenantModel.findByIdAndUpdate(
      tenantId,
      { status, activo },
      { new: true }
    );

    if (!updatedTenant) {
      return NextResponse.json({ error: 'Tenant no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ success: true, tenant: updatedTenant });
  } catch (error) {
    console.error('❌ Error actualizando tenant:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}