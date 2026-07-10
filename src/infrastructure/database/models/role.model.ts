import { Schema, model, Document } from 'mongoose';
import { tenantPlugin } from '../plugins/multi-tenant.plugin'; // ✅ Importación nombrada corregida

export interface IRole extends Document {
  tenantId: Schema.Types.ObjectId;
  name: string; // Ej: 'Maestra', 'Dirección'
  permissions: string[]; // Ej: ['attendance:write-group', 'attendance:read-group']
}

const roleSchema = new Schema<IRole>({
  name: { type: String, required: true, trim: true },
  permissions: [{ type: String, required: true }]
}, {
  timestamps: true,
  versionKey: false
});

// Aplicamos el aislamiento Multi-Tenant
roleSchema.plugin(tenantPlugin);

// Índice compuesto: No pueden existir nombres de roles repetidos en la MISMA escuela
roleSchema.index({ tenantId: 1, name: 1 }, { unique: true });

export const RoleModel = model<IRole>('Role', roleSchema);