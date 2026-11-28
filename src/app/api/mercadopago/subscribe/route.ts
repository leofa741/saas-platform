import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/auth';
import { MercadoPagoConfig, PreApproval } from 'mercadopago';
import TenantModel from '@/app/models/Tenant';
import connectDB from '@/app/lib/mongoose';


// Inicializar cliente de MercadoPago
const client = new MercadoPagoConfig({ 
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' 
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    await connectDB();
    const body = await req.json();
    const { tenantId, plan } = body;

    // 1. Buscar el tenant para obtener su email y nombre
    const tenant = await TenantModel.findById(tenantId);
    if (!tenant) {
      return NextResponse.json({ error: 'Tienda no encontrada' }, { status: 404 });
    }

    // 2. Definir precios según el plan (ejemplo en ARS)
    const prices: Record<string, number> = {
      basic: 5000,    // $25.000/mes
      premium: 15000  // $45.000/mes
    };


    const amount = prices[plan] || prices.basic;

    // 3. Configurar la suscripción (PreApproval)
    const preApproval = new PreApproval(client);
    const subscriptionData = {
      reason: `Suscripción Mensual - Plan ${plan.charAt(0).toUpperCase() + plan.slice(1)} en EmprendeFácil`,
      external_reference: tenantId, // 👈 CLAVE: Esto nos permite saber qué tenant pagó en el Webhook
      payer_email: tenant.email,
      auto_recurring: {
        frequency: 1,
        frequency_type: 'months',
        transaction_amount: amount,
        currency_id: 'ARS'
      },
      back_url: `${process.env.NEXT_APP_URL}/gestion?payment=success`,
      status: 'authorized'
    };

    // 4. Crear la suscripción en MercadoPago
    const response = await preApproval.create({ body: subscriptionData });

    return NextResponse.json({ 
      success: true, 
      initPoint: response.init_point // URL a la que redirigimos al usuario
    });

  } catch (error: any) {
    console.error('❌ Error creando suscripción en MercadoPago:', error);
    return NextResponse.json({ error: 'Error al procesar el pago' }, { status: 500 });
  }
}