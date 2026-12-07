import ParqueaderoConfig from '../model/parqueadero_config.model.js';
import { HttpError } from '../middleware/errors.js';

export const getParqueaderoConfig = async () => {
  let cfg = await ParqueaderoConfig.findOne({ clave: 'global' });
  if (!cfg) {
    cfg = await ParqueaderoConfig.create({ clave: 'global', cupo_visitantes: null });
  }
  return { cupo_visitantes: cfg.cupo_visitantes ?? null };
};

export const updateParqueaderoConfig = async (body) => {
  const raw = body?.cupo_visitantes;
  let cupo = null;

  if (raw !== null && raw !== undefined && raw !== '') {
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 9999) {
      throw new HttpError(400, 'cupo_visitantes debe ser un entero entre 0 y 9999 o null');
    }
    cupo = n;
  }

  const cfg = await ParqueaderoConfig.findOneAndUpdate(
    { clave: 'global' },
    { $set: { cupo_visitantes: cupo }, $setOnInsert: { clave: 'global' } },
    { new: true, upsert: true, runValidators: true }
  );

  return { cupo_visitantes: cfg.cupo_visitantes ?? null };
};
