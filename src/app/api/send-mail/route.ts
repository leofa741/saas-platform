import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import TenantModel from '@/app/models/Tenant';

interface ContactForm {
  name: string;
  contact: string;
  motivo: string; // 👈 Cambiado de 'interest' específico a genérico
  message: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: ContactForm = await req.json();
    const { name, contact, motivo, message } = body;

    if (!name?.trim() || !contact?.trim() || !message?.trim() || !motivo) {
      return NextResponse.json(
        { success: false, message: 'Por favor, completá los campos obligatorios.' },
        { status: 400 }
      );
    }

    // 👈 1. DETECTAR TENANT (Tu lógica original, que es perfecta)
    const host = req.headers.get('host') || 'localhost';
    const subdomain = host.split('.')[0];
    
    const tenant = await TenantModel.findOne({ subdomain, activo: true });
    
    const brandName = tenant ? tenant.nombre : (process.env.BRAND_NAME || 'EmprendeFácil');
    const recipientEmail = tenant ? tenant.email : (process.env.MAILER_ADMIN_LOG || process.env.MAILER_EMAIL);

    const transporter = nodemailer.createTransport({
      service: process.env.MAILER_SERVICE || 'gmail',
      host: process.env.MAILER_HOST,
      port: parseInt(process.env.MAILER_PORT || '587'),
      secure: process.env.MAILER_SECURE === 'true',
      auth: {
        user: process.env.MAILER_EMAIL,
        pass: process.env.MAILER_SECRET_KEY,
      },
    });

    await transporter.verify();

    // 👈 2. PLANTILLA DINÁMICA Y UNIVERSAL
    const emailContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #FAF7F2; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E8DFD0; overflow: hidden; }
          .header { background-color: #F5F3FF; padding: 24px; text-align: center; border-bottom: 1px solid #E8DFD0; }
          .header h1 { color: #3D2B1F; font-size: 20px; margin: 0; }
          .body { padding: 32px; }
          .card { background: #FAF7F2; padding: 16px; border-radius: 8px; margin-bottom: 16px; border: 1px solid #E8DFD0; }
          .label { color: #8B6F47; font-size: 11px; text-transform: uppercase; font-weight: 700; margin-bottom: 4px; display: block; }
          .value { color: #3D2B1F; font-size: 15px; font-weight: 600; margin: 0; }
          .message { background: #FFFFFF; padding: 16px; border-radius: 8px; border-left: 3px solid #C9A961; color: #3D2B1F; line-height: 1.6; white-space: pre-wrap; }
          .footer { text-align: center; padding: 24px; color: #8B6F47; font-size: 12px; background-color: #FAF7F2; border-top: 1px solid #E8DFD0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✨ Nueva Consulta Web</h1>
          </div>
          <div class="body">
            <div class="card">
              <span class="label">Motivo de la consulta</span>
              <p class="value">${motivo}</p>
            </div>
            <div class="card">
              <span class="label">Nombre completo</span>
              <p class="value">${name}</p>
              <span class="label" style="margin-top: 12px;">Email o Teléfono</span>
              <p class="value">${contact}</p>
            </div>
            <div class="card">
              <span class="label">Mensaje del cliente</span>
              <div class="message">${message.replace(/\n/g, '<br>')}</div>
            </div>
          </div>
          <div class="footer">
            <p style="margin: 0; font-weight: 700;">${brandName}</p>
            <p style="margin: 4px 0 0 0;">Este mensaje fue enviado desde el formulario de contacto de tu sitio web.</p>
          </div
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"Formulario Web" <${process.env.MAILER_EMAIL}>`,
      to: recipientEmail, // 👈 Llega al dueño de ESTA tienda
      replyTo: contact.includes('@') ? contact : undefined,
      subject: `✨ Nueva consulta: ${motivo} - ${name}`,
      html: emailContent,
      text: `Nueva Consulta: ${motivo}\nNombre: ${name}\nContacto: ${contact}\nMensaje: ${message}`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email enviado a ${recipientEmail} para la tienda: ${brandName}`);

    return NextResponse.json({ 
      success: true, 
      message: '¡Mensaje enviado con éxito! Te responderemos a la brevedad.' 
    });

  } catch (error) {
    console.error('❌ Error al enviar el correo:', error);
    return NextResponse.json(
      { success: false, message: 'Ocurrió un error al enviar tu consulta.' },
      { status: 500 }
    );
  }
}