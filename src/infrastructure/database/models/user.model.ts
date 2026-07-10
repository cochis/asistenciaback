import { Schema, model, Document } from 'mongoose';
import { tenantPlugin } from '../plugins/multi-tenant.plugin';

export interface IUser extends Document {
  name: string;
  lastName: string;
  email: string;
  password?: string;
  role: 'Admin' | 'Teacher' | 'Staff' | 'Student' | 'SuperAdmin'; // 🎓 Rol 'Student' agregado al tipado
  isActive: boolean;
  tenantId: string; // Se gestiona automáticamente mediante el plugin multi-tenant
}

const UserSchema = new Schema<IUser>(
  {
    name: { 
      type: String, 
      required: true, 
      trim: true 
    },
    lastName: { 
      type: String, 
      required: true, 
      trim: true 
    },
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      trim: true, 
      lowercase: true 
    },
    password: { 
      type: String, 
      required: true 
    },
    role: { 
      type: String, 
      required: true, 
      enum: ['Admin', 'Teacher', 'Staff', 'Student', 'SuperAdmin'], // 🎓 Agregado al validador estricto de MongoDB
      default: 'Student' // Modificado por defecto para agilizar el alta de alumnos
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { 
    timestamps: true,
    // Mapea automáticamente el virtual 'id' (string) al enviar datos por HTTP
    toJSON: {
      virtuals: true,
      transform: (_, ret: any) => {
        delete ret.password; // 🔒 FILTRO DE SEGURIDAD: Nunca expone la contraseña al Frontend
        delete ret.__v;      // Limpia el contador de revisiones interno de Mongoose
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

/**
 * CAPA DE SEGURIDAD MULTI-TENANT
 * Acoplamos el plugin para interceptar operaciones de lectura/escritura de usuarios
 * y restringir las búsquedas exclusivamente a la escuela (Tenant) del administrador.
 */
UserSchema.plugin(tenantPlugin);

export const UserModel = model<IUser>('User', UserSchema);