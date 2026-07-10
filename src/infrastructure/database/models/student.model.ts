import { Schema, model, Document } from 'mongoose';
import { tenantPlugin } from '../plugins/multi-tenant.plugin'; // ✅ Importación nombrada corregida

export interface IStudent extends Document {
  tenantId: Schema.Types.ObjectId;
  enrollment: string; // Matrícula única del alumno
  firstName: string;
  lastName: string;
  currentGroupId: Schema.Types.ObjectId;
  status: 'Regular' | 'En Riesgo' | 'Baja';
  monthlyAttendancePercentage: number; // Campo pre-calculado para optimización de UI
}

const studentSchema = new Schema<IStudent>({
  enrollment: { type: String, required: true, trim: true, uppercase: true },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  currentGroupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true },
  status: { type: String, enum: ['Regular', 'En Riesgo', 'Baja'], default: 'Regular' },
  monthlyAttendancePercentage: { type: Schema.Types.Number, default: 100.0, min: 0, max: 100 }
}, {
  timestamps: true,
  versionKey: false
});

studentSchema.plugin(tenantPlugin);

// Restricción Multi-Tenant: La matrícula es única por escuela
studentSchema.index({ tenantId: 1, enrollment: 1 }, { unique: true });
// Índice secundario para optimizar la búsqueda alfabética en el pase de lista móvil
studentSchema.index({ currentGroupId: 1, lastName: 1, firstName: 1 });

export const StudentModel = model<IStudent>('Student', studentSchema);