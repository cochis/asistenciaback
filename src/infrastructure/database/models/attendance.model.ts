import { Schema, model, Document, Types } from 'mongoose';
import { tenantPlugin } from '../plugins/multi-tenant.plugin';

export interface IAttendanceRecord {
  studentId: Types.ObjectId;
  status: 'Presente' | 'Falta' | 'Retardo' | 'Justificado';
  remarks?: string;
}

export interface IAttendance extends Document {
  groupId: Types.ObjectId;
  teacherId: Types.ObjectId;
  date: string; // Formato estricto YYYY-MM-DD
  records: IAttendanceRecord[];
  tenantId: string;
}

const AttendanceRecordSchema = new Schema<IAttendanceRecord>({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    required: true, 
    enum: ['Presente', 'Falta', 'Retardo', 'Justificado'] 
  },
  remarks: { type: String, trim: true }
}, { _id: false }); // Evitamos generar un _id por cada fila de alumno para optimizar espacio

const AttendanceSchema = new Schema<IAttendance>(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    records: [AttendanceRecordSchema]
  },
  { timestamps: true }
);

/**
 * 🔒 ESCUDO DE DUPLICADOS:
 * Este índice compuesto garantiza que no existan dos registros de asistencia
 * para la misma fecha dentro del mismo salón de clases.
 */
AttendanceSchema.index({ groupId: 1, date: 1 }, { unique: true });

// Acoplamos nuestra seguridad Multi-Tenant corporativa
AttendanceSchema.plugin(tenantPlugin);

export const AttendanceModel = model<IAttendance>('Attendance', AttendanceSchema);