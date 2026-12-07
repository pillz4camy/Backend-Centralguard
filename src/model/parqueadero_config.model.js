import { Schema, model } from 'mongoose';

const parqueaderoConfigSchema = new Schema(
  {
    clave: { type: String, required: true, unique: true, default: 'global' },
    cupo_visitantes: { type: Number, default: null, min: 0 }
  },
  {
    collection: 'parqueaderos_config',
    timestamps: true,
    versionKey: false
  }
);

export default model('ParqueaderoConfig', parqueaderoConfigSchema);
