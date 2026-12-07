import { Schema, model } from 'mongoose';

export const NIVELES_ADVERTENCIA = ['Leve', 'Moderado', 'Grave'];

const advertenciaSchema = new Schema(
  {
    empleado: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    supervisor_nombre: { type: String, trim: true, default: 'Supervisor' },
    motivo: { type: String, required: true, trim: true, maxlength: 200 },
    descripcion: { type: String, required: true, trim: true },
    nivel: { type: String, enum: NIVELES_ADVERTENCIA, default: 'Leve' },
    fecha: { type: Date, default: Date.now }
  },
  {
    collection: 'advertencias',
    timestamps: true,
    versionKey: false
  }
);

advertenciaSchema.index({ empleado: 1, fecha: -1 });

export default model('Advertencia', advertenciaSchema);
