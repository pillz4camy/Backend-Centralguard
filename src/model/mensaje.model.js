import { Schema, model } from 'mongoose';

const mensajeSchema = new Schema(
  {
    remitente: { type: String, required: true, trim: true },
    destinatario: { type: String, required: true, trim: true },
    mensaje: { type: String, required: true, trim: true },
    fecha: { type: Date, default: Date.now }
  },
  {
    collection: 'mensajes',
    timestamps: true,
    versionKey: false
  }
);

mensajeSchema.index({ createdAt: 1 });

export default model('Mensaje', mensajeSchema);
