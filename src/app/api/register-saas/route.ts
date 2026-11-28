import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/mongoose';
import TenantModel from '@/app/models/Tenant';
import UserModel from '@/app/models/User';
import bcrypt from 'bcrypt';
import { emailTransporter } from '@/app/lib/emails/transporter';

// 👈 IMPORTAMOS LA NUEVA PLANTILLA EXCLUSIVA PARA EL SAAS
import { getSaaSWelcomeEmailTemplate } from '@/app/lib/emails/templates/saasWelcomeEmail';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const trialEndDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 días desde hoy


    const { name, email, password, storeName, subdomain } = body;

    // 1. Validaciones básicas
    if (!name || !email || !password || !storeName || !subdomain) {
      return NextResponse.json({ error: 'Todos los campos son obligatorios' }, { status: 400 });
    }

    // 2. Validar formato del subdominio
    const subdomainRegex = /^[a-z0-9-]+$/;
    if (!subdomainRegex.test(subdomain) || subdomain.length < 3) {
      return NextResponse.json({ error: 'El nombre de la tienda solo puede tener letras minúsculas, números y guiones (mínimo 3 caracteres).' }, { status: 400 });
    }

    // 3. Verificar que el subdominio no exista ya
    const existingTenant = await TenantModel.findOne({ subdomain: subdomain.toLowerCase() });
    if (existingTenant) {
      return NextResponse.json({ error: 'Ese nombre de tienda ya está en uso. Prueba con otro.' }, { status: 409 });
    }

    // 4. Verificar que el email no exista ya
    const existingUser = await UserModel.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ error: 'Este correo electrónico ya está registrado.' }, { status: 409 });
    }

    // 5. CREAR EL TENANT (La tienda)
    const newTenant = await TenantModel.create({
      nombre: storeName.trim(),
      subdomain: subdomain.toLowerCase().trim(),
      email: email.toLowerCase().trim(),
      plan: 'trial', // 👈 Plan inicial
      status: 'active', // 👈 Estado inicial
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 👈 Fecha de finalización de la prueba (14 días)
      nextBillingDate: trialEndDate, // 👈 ¡CORRECCIÓN! El primer cobro se intenta cuando termina la prueba
      mpSubscriptionId: '', // 👈 ID de la suscripción en MercadoPago
      activo: true,
      config: {
        colores: { primary: '#3D2B1F', secondary: '#C9A961' },
        whatsapp: '',
        description: `Tienda de ${storeName}`,
      }
    });

    // 6. CREAR EL USUARIO ADMIN (El dueño)
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await UserModel.create({
      name: name.trim(),
      lastName: '',
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: 'admin',
      tenantId: newTenant._id, // 👈 VINCULACIÓN CRÍTICA
    });

    // 7. ENVIAR EMAIL DE BIENVENIDA AL EMPRENDEDOR (Usando la plantilla nueva)
    try {
      const emailData = getSaaSWelcomeEmailTemplate(newUser.name, newUser.email, newTenant.nombre);

      await emailTransporter.sendMail({
        from: `"${newTenant.nombre}" <${process.env.MAILER_EMAIL}>`,
        to: newUser.email,
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text
      });
      console.log(`✅ Email de bienvenida SaaS enviado a ${newUser.email} para la tienda ${newTenant.nombre}`);
    } catch (emailError) {
      console.error('⚠️ Error enviando email de bienvenida SaaS:', emailError);
    }

    return NextResponse.json({
      success: true,
      message: '¡Tienda creada exitosamente! Revisa tu correo para iniciar sesión.',
      subdomain: newTenant.subdomain
    }, { status: 201 });

  } catch (error: any) {
    console.error('❌ Error registrando nuevo tenant:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}