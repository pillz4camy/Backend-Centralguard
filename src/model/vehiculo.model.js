import { Schema, model } from 'mongoose';

const vehiculoSchema = new Schema(
  {
    placa: { 
      type: String, 
      required: true, 
      unique: true, 
      uppercase: true, 
      trim: true, 
      maxlength: 15 
    },
    tipo: { type: String, enum: ['automóvil', 'motocicleta', 'bicicleta', 'camión', 'otro'], default: 'automóvil' },
    marca: { type: String, trim: true, maxlength: 50 },
    modelo: { type: String, trim: true, maxlength: 50 },
    color: { type: String, trim: true, maxlength: 20 },
    es_fijo: { type: Boolean, default: false },
    propietario: { type: String, trim: true, maxlength: 100, default: '' },
    destino: { type: String, trim: true, maxlength: 100, default: '' },
    parqueadero: { type: String, trim: true, maxlength: 30, default: '' },
    activo: { type: Boolean, default: true }
  },
  { 
    collection: 'vehiculos', 
    timestamps: true, 
    versionKey: false 
  }
);

export default model('Vehiculo', vehiculoSchema);