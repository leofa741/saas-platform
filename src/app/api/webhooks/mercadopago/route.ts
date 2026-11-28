import { NextRequest, NextResponse } from 'next/server';
import { MercadoPagoConfig, PreApproval } from 'mercadopago';
import TenantModel from '@/app/models/Tenant';
import connectDB from '@/app/lib/mongoose';

const client = new MercadoPagoConfig({ 
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' 
});

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const topic = searchParams.get('topic');
    const id = searchParams.get('id');

    // Solo nos interesan las notificaciones de suscripciones (preapprovals)
    if (topic === 'preapproval' && id) {
      await connectDB();
      

      const preApproval = new PreApproval(client);
      // Consultamos los datos reales de la suscripción a MercadoPago
      const subscriptionData = await preApproval.get({ id });

      const tenantId = subscriptionData.external_reference;
      const status = subscriptionData.status; // 'authorized', 'paused', 'cancelled'

      if (tenantId) {
        // 👈 AQUÍ OCURRE LA MAGIA: Actualizamos el tenant según el estado del pago
        const updateData: any = {
          mpSubscriptionId: id,
        };

        if (status === 'authorized') {
          updateData.plan = 'basic'; // O el plan que haya elegido
          updateData.status = 'active';
          // Extender el próximo cobro a 30 días desde hoy
          updateData.nextBillingDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          updateData.activo = true;
        } else if (status === 'cancelled' || status === 'paused') {
          updateData.status = 'past_due';
          updateData.activo = false; // Bloqueamos la tienda
        }

        await TenantModel.findByIdAndUpdate(tenantId, updateData);
        console.log(`✅ Webhook MP: Tenant ${tenantId} actualizado a estado: ${status}`);
      }
    }

    // Siempre responder 200 a MercadoPago para que no siga reintentando
    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error) {
    console.error('❌ Error procesando webhook de MercadoPago:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

// MercadoPago a veces envía OPTIONS para verificar el endpoint
export async function OPTIONS() {
  return NextResponse.json({}, { status: 200 });
}