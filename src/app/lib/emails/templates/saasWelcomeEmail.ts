export const getSaaSWelcomeEmailTemplate = (userName: string, email: string, tenantName: string) => {
  // ✅ USAMOS EL NOMBRE DINÁMICO DE LA TIENDA DEL EMPRENDEDOR
  const brandName = tenantName || process.env.BRAND_NAME || 'EmprendeFácil';
  const brandColor = process.env.BRAND_COLOR || '#3D2B1F'; 
  const brandLocation = process.env.BRAND_LOCATION || 'Buenos Aires, Argentina';
  const displayName = userName || email.split('@')[0];

  return {
    subject: `✨ ¡Bienvenido a ${brandName}! Tu tienda está lista`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { margin: 0; padding: 0; background-color: #FAF7F2; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    .wrapper { width: 100%; table-layout: fixed; background-color: #FAF7F2; padding: 40px 20px; }
    .main-card { max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 20px; border: 1px solid #E8DFD0; box-shadow: 0 10px 30px rgba(61, 43, 31, 0.04); overflow: hidden; }
    .header { padding: 40px 32px 32px 32px; text-align: center; background-color: #F5F3FF; border-bottom: 1px solid #E8DFD0; }
    .header h1 { color: ${brandColor}; margin: 0 0 8px; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }
    .header-sub { color: #8B6F47; margin: 0; font-size: 15px; font-weight: 500; }
    .body-content { padding: 32px; }
    .info-card { background-color: #FAF7F2; border-left: 3px solid #C9A961; border-radius: 12px; padding: 24px; margin: 24px 0; }
    .badge { display: inline-block; background-color: ${brandColor}; color: #FAF7F2; padding: 6px 16px; border-radius: 9999px; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 16px; }
    .info-title { margin: 0 0 12px; font-weight: 600; color: #3D2B1F; font-size: 16px; }
    .info-detail { color: #6B5B4F; margin: 6px 0 0; font-size: 14px; line-height: 1.5; }
    .footer { background-color: #FAF7F2; padding: 24px 32px; text-align: center; border-top: 1px solid #E8DFD0; }
    .footer-brand { color: #8B6F47; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; margin: 0 0 8px 0; }
    .footer-copy { color: #A8A29E; font-size: 12px; margin: 0; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="main-card">
      <div class="header">
        <h1>✨ ¡Bienvenido a ${brandName}!</h1>
        <p class="header-sub">Tu cuenta de administrador está lista</p>
      </div>

      <div class="body-content">
        <p style="font-size: 15px; line-height: 1.6; color: #6B5B4F; margin-top: 0;">
          Hola <strong style="color: #3D2B1F;">${displayName}</strong>,
        </p>
        <p style="font-size: 15px; line-height: 1.6; color: #6B5B4F; margin-bottom: 0;">
          ¡Felicidades! Has creado exitosamente tu tienda <strong>${brandName}</strong>. 
          Ya puedes iniciar sesión y comenzar a cargar tus productos, gestionar clientes y recibir pedidos.
        </p>
        
        <div class="info-card">
          <span class="badge">🚀 Próximos pasos</span>
          <p class="info-title">1. Configura tu perfil y métodos de pago.</p>
          <p class="info-detail">2. Carga tu primer producto o diseño personalizado.</p>
          <p class="info-detail">3. ¡Comparte tu nueva tienda con el mundo!</p>
        </div>

        <p style="font-size: 15px; line-height: 1.6; color: #6B5B4F; text-align: center; font-style: italic; margin-top: 32px; border-top: 1px solid #E8DFD0; padding-top: 24px;">
          "¿Tenés una idea en mente? Estamos aquí para ayudarte a hacerla realidad."
        </p>
      </div>

      <div class="footer">
        <p class="footer-brand">${brandName} · ${brandLocation}</p>
        <p class="footer-copy">© ${new Date().getFullYear()} · Hecho con dedicación y buena energía 💜</p>
      </div>
    </div>
  </div>
</body>
</html>`,
    text: `
¡Bienvenido a ${brandName}!

Hola ${displayName},

¡Felicidades! Has creado exitosamente tu tienda ${brandName}. 
Ya puedes iniciar sesión y comenzar a cargar tus productos, gestionar clientes y recibir pedidos.

Próximos pasos:
1. Configura tu perfil.
2. Carga tu primer producto.
3. ¡Comparte tu nueva tienda con el mundo!

"¿Tenés una idea en mente? Estamos aquí para ayudarte a hacerla realidad."

---
${brandName} · ${brandLocation} · Hecho con dedicación y buena energía 💜
    `.trim()
  };
};