import { headers } from 'next/headers';
import connectDB from '@/app/lib/mongoose';
import TenantModel from '@/app/models/Tenant';

export async function getActiveTenant() {
  try {
    await connectDB();
    
    // 1. Obtenemos el host de la petición (ej: "maktub.tudominio.com.ar" o "localhost:3000")
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost';
    
    // 2. Extraemos el subdominio (la parte antes del primer punto)
    const subdomain = host.split('.')[0];

    // 3. Si estamos en el dominio principal del SaaS (ej: "www" o "tudominio"), no hay tenant específico
    // ⚠️ IMPORTANTE: Cambia 'tudominio' por el nombre real de tu dominio principal sin el .com.ar
    if (subdomain === 'www' || subdomain === 'tudominio' || subdomain === 'localhost') {
      return null; 
    }

    // 4. Buscamos el tenant activo con ese subdominio
    const tenant = await TenantModel.findOne({ 
      subdomain: subdomain.toLowerCase(), 
      activo: true 
    }).lean();

    return tenant;
  } catch (error) {
    console.error('❌ Error obteniendo tenant:', error);
    return null;
  }
}