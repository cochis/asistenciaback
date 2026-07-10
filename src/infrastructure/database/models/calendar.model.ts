import { Schema, model, Document } from 'mongoose';
import { tenantPlugin } from '../plugins/multi-tenant.plugin'; // ✅ Importación nombrada corregida

export interface ICalendar extends Document {
  tenantId: Schema.Types.ObjectId;
  academicCycleId: Schema.Types.ObjectId;
  holidays: string[];    // Array de fechas ["2026-09-16", "2026-11-16"] (Festivos oficiales SEP)
  suspensions: string[]; // Array de fechas de suspensiones internas o CTE (Consejo Técnico Escolar)
}

const calendarSchema = new Schema<ICalendar>({
  academicCycleId: { type: Schema.Types.ObjectId, ref: 'AcademicCycle', required: true, unique: true },
  holidays: [{ type: String }],
  suspensions: [{ type: String }]
}, {
  timestamps: true,
  versionKey: false
});

calendarSchema.plugin(tenantPlugin);

export const CalendarModel = model<ICalendar>('Calendar', calendarSchema);