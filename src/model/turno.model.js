import { Schema, model } from 'mongoose';

export const ESTADOS_TURNO = ['programado', 'aceptado', 'activo', 'terminado', 'finalizado', 'cerrado', 'cancelado'];

const turnoSchema = new Schema(
  {
    conjunto: { 
      type: Schema.Types.ObjectId, 
      ref: 'Conjunto', 
      required: true 
    },
    empleado: { 
      type: Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    puesto_vigilancia: { 
      type: Schema.Types.ObjectId, 
      ref: 'Puesto', 
      required: true 
    },
    fecha: { type: Date, required: true, default: Date.now },
    hora_inicio: { type: Date, required: true, default: Date.now },
    hora_fin: { type: Date, default: null },
    estado: { type: String, enum: ESTADOS_TURNO, default: 'programado' },
    observaciones: { type: String, trim: true },
    asignado_por: { type: String, trim: true, default: null },
    fecha_aceptacion: { type: Date, default: null },
    fecha_terminado: { type: Date, default: null },
    nota_terminado: { type: String, trim: true, default: null },
    fecha_cierre: { type: Date, default: null },
    cerrado_por: { type: String, trim: true, default: null },
    observacion_cierre: { type: String, trim: true, default: null }
  },
  { 
    collection: 'turnos', 
    timestamps: true, 
    versionKey: false 
  }
);

turnoSchema.index({ empleado: 1, fecha: -1 });
turnoSchema.index({ conjunto: 1, estado: 1 });

export default model('Turno', turnoSchema);