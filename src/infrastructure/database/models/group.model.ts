import { Schema, model, Document, Types } from 'mongoose';
import { tenantPlugin } from '../plugins/multi-tenant.plugin';

export interface IGroup extends Document {
  name: string;
  grade: string;             // 🔄 Requerido por tu BD
  educationalLevel: 'Preescolar' | 'Primaria' | 'Secundaria' | 'Bachillerato'; // 🔄 Nombre exacto
  shift: 'Matutino' | 'Vespertino' | 'Nocturno';
  teacherId: Types.ObjectId; // 🔄 Requerido por tu BD
  academicCycleId: string;   // 🔄 Requerido por tu BD (puedes usar string o ObjectId según tu otra colección)
  studentIds: Types.ObjectId[]; // 🎓 Padrón de alumnos inscritos
  tenantId: string;
}

const GroupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true },
    grade: { type: String, required: true, trim: true },
    educationalLevel: { 
      type: String, 
      required: true, 
      enum: ['Preescolar', 'Primaria', 'Secundaria', 'Bachillerato'] 
    },
    shift: { 
      type: String, 
      required: true, 
      enum: ['Matutino', 'Vespertino', 'Nocturno'],
      default: 'Matutino'
    },
    teacherId: { 
      type: Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    academicCycleId: { 
      type: String, 
      required: true 
    },
    studentIds: [{ 
      type: Schema.Types.ObjectId, 
      ref: 'User' 
    }]
  },
  { timestamps: true }
);

GroupSchema.plugin(tenantPlugin);

export const GroupModel = model<IGroup>('Group', GroupSchema);