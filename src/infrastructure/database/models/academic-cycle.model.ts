import { Schema, model, Document } from 'mongoose';
import { tenantPlugin } from '../plugins/multi-tenant.plugin'; // ✅ Importación nombrada corregida

export interface IAcademicCycle extends Document {
  tenantId: Schema.Types.ObjectId;
  name: string;       // Ej: "Ciclo Escolar 2026-2027"
  startDate: string;  // Formato: YYYY-MM-DD
  endDate: string;    // Formato: YYYY-MM-DD
  isActive: boolean;
}

const academicCycleSchema = new Schema<IAcademicCycle>({
  name: { type: String, required: true, trim: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  isActive: { type: Boolean, default: false }
}, {
  timestamps: true,
  versionKey: false
});

academicCycleSchema.plugin(tenantPlugin);

// Índice compuesto: Solo un ciclo activo con el mismo nombre por escuela
academicCycleSchema.index({ tenantId: 1, name: 1 }, { unique: true });

export const AcademicCycleModel = model<IAcademicCycle>('AcademicCycle', academicCycleSchema);