import mongoose from 'mongoose';
import Advertencia, { NIVELES_ADVERTENCIA } from '../model/advertencia.model.js';
import { HttpError } from '../middleware/errors.js';

const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'El id no es válido');
  return String(id);
};

export const listarAdvertencias = async (query = {}) => {
  const filtro = {};
  if (query.empleado) filtro.empleado = validarId(query.empleado);
  if (query.nivel) {
    if (!NIVELES_ADVERTENCIA.includes(query.nivel)) throw new HttpError(400, 'Nivel inválido');
    filtro.nivel = query.nivel;
  }

  return Advertencia.find(filtro)
    .populate('empleado', 'nombre apellido correo documento rol')
    .sort({ fecha: -1, createdAt: -1 });
};

export const crearAdvertencia = async (body) => {
  const { empleado, supervisor_nombre, motivo, descripcion, nivel, fecha } = body || {};
  if (!empleado || !motivo || !descripcion) {
    throw new HttpError(400, 'empleado, motivo y descripcion son obligatorios');
  }
  validarId(empleado);
  const nivelValido = nivel && NIVELES_ADVERTENCIA.includes(nivel) ? nivel : 'Leve';

  const adv = await Advertencia.create({
    empleado,
    supervisor_nombre: supervisor_nombre ? String(supervisor_nombre).trim() : 'Supervisor',
    motivo: String(motivo).trim(),
    descripcion: String(descripcion).trim(),
    nivel: nivelValido,
    fecha: fecha ? new Date(fecha) : new Date()
  });

  return Advertencia.findById(adv._id).populate('empleado', 'nombre apellido correo documento rol');
};

export const eliminarAdvertencia = async (id) => {
  const adv = await Advertencia.findByIdAndDelete(validarId(id));
  if (!adv) throw new HttpError(404, 'Advertencia no encontrada');
  return adv;
};
