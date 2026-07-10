import { Schema, model, Document } from 'mongoose';

export interface ITenant extends Document {
  name: string;
  subdomain: string; 
  cct: string;       
  isActive: boolean;
  createdAt: Date;
}

const tenantSchema = new Schema<ITenant>({
  name: { type: String, required: true, trim: true },
  subdomain: { type: String, required: true, unique: true, trim: true, lowercase: true }, // <-- Esto ya genera el índice automático
  cct: { type: String, required: true, unique: true, trim: true, uppercase: true },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true,
  versionKey: false
});

export const TenantModel = model<ITenant>('Tenant', tenantSchema);