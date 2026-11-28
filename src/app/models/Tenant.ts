// src/app/models/Tenant.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface ITenant extends Document {
  nombre: string;
  subdomain: string;
  email: string;
  plan: 'trial' | 'basic' | 'premium'; // 👈 Agregamos 'trial'
  status: 'active' | 'past_due' | 'paused' | 'canceled'; // 👈 Estado de la suscripción
  trialEndsAt?: Date; // 👈 Fecha en que termina la prueba
  nextBillingDate?: Date; // 👈 Fecha del próximo cobro
  mpSubscriptionId?: string; // 👈 ID de la suscripción en MercadoPago
  activo: boolean;
  config: {
    colores: {
      primary: string;
      secondary: string;
    };
    logoUrl: string;
    whatsapp: string;
    description: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const tenantSchema = new Schema<ITenant>({
  nombre: { type: String, required: true },
  subdomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email: { type: String, required: true, unique: true },
  plan: { type: String, enum: ['trial', 'basic', 'premium'], default: 'trial' },
  status: { type: String, enum: ['active', 'past_due', 'paused', 'canceled'], default: 'active' },
  trialEndsAt: { type: Date },
  nextBillingDate: { type: Date },
  mpSubscriptionId: { type: String, default: '' },
  activo: { type: Boolean, default: true },
  config: {
    colores: {
      primary: { type: String, default: '#3D2B1F' },
      secondary: { type: String, default: '#C9A961' },
    },
    logoUrl: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    description: { type: String, default: '' },
  },
}, {
  timestamps: true,
});

// Esta línea evita errores de recompilación en Next.js (dev mode)
export default mongoose.models.Tenant || mongoose.model<ITenant>('Tenant', tenantSchema);