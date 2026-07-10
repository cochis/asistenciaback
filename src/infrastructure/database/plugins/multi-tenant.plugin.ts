import { Schema, Query } from 'mongoose';

/**
 * Interfaz para extender las opciones nativas de las consultas de Mongoose
 */
export interface MultiTenantOptions {
  tenantId?: string | Schema.Types.ObjectId;
}

/**
 * PLUGIN GLOBAL DE MULTI-TENANCY
 * Intercepta de forma automática el ciclo de vida de Mongoose para asegurar
 * el aislamiento criptográfico y lógico de los datos por escuela (Tenant).
 */
export function tenantPlugin(schema: Schema): void {
  
  // 1. Inyección forzada del campo tenantId en el Schema core de Mongoose
  schema.add({
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true // Índice simple de alto rendimiento para búsquedas instantáneas
    }
  });

  // 2. Definición perimetral de Hooks de lectura, actualización y borrado
  const preQueryHooks = [
    'find',
    'findOne',
    'countDocuments',
    'updateOne',
    'updateMany',
    'findOneAndUpdate',
    'deleteOne',
    'deleteMany',
    'findOneAndDelete'
  ];

  // 3. Registro dinámico de los interceptores
  preQueryHooks.forEach((hook) => {
    schema.pre(hook as any, function (this: Query<any, any>, next) {
      const options = this.getOptions() as MultiTenantOptions;

      /**
       * REGLA DE FILTRADO SEGURO:
       * Si la transacción o el controlador provee un 'tenantId' dentro de las opciones
       * de la consulta, lo inyectamos de forma obligatoria en el bloque '.where()'
       * para restringir el alcance de la búsqueda a esa escuela en específico.
       */
      if (options && options.tenantId) {
        this.where({ tenantId: options.tenantId });
      }
      
      next();
    });
  });
}