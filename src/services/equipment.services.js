import mongoose from 'mongoose';
import Equipment, { ESTADOS_EQUIPO } from '../model/equipment.model.js';
import { HttpError } from '../middleware/errors.js';

const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'El id no es válido');
  return String(id);
};

export const listar = async (query = {}) => {
  const filtro = {};
  if (query.estado) {
    if (!ESTADOS_EQUIPO.includes(query.estado)) throw new HttpError(400, 'Estado inválido');
    filtro.estado = query.estado;
  }
  if (query.serial) {
    filtro.serial_unico = String(query.serial).trim().toUpperCase();
  }
  if (query.asignado_a) {
    filtro.asignado_a = validarId(query.asignado_a);
  }
  return Equipment.find(filtro)
    .populate('asignado_a', 'nombre apellido correo')
    .sort({ createdAt: -1 });
};

export const obtener = async (id) => {
  const eq = await Equipment.findById(validarId(id)).populate('asignado_a', 'nombre apellido correo');
  if (!eq) throw new HttpError(404, 'Equipo no encontrado');
  return eq;
};

export const crear = async (body) => {
  const nombre_activo = body.nombre_activo || body.nombre;
  const rawSerial = body.serial_unico || body.serial;
  const serial_unico = rawSerial
    ? String(rawSerial).trim().toUpperCase()
    : `ACT-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
  const estado = body.estado || 'Bueno';
  const observaciones = body.observaciones || '';
  const asignado_a = body.asignado_a ? validarId(body.asignado_a) : null;
  const asignado_por = asignado_a ? String(body.asignado_por || 'Supervisor').trim() : null;

  if (!nombre_activo) {
    throw new HttpError(400, 'nombre_activo es obligatorio');
  }

  if (!ESTADOS_EQUIPO.includes(estado)) {
    throw new HttpError(400, `Estado inválido. Opciones: ${ESTADOS_EQUIPO.join(', ')}`);
  }

  const eq = await Equipment.create({
    nombre_activo: String(nombre_activo).trim(),
    serial_unico,
    estado,
    observaciones: String(observaciones).trim(),
    asignado_a,
    asignado_por,
    fecha_entrega: asignado_a ? new Date() : null
  });

  return Equipment.findById(eq._id).populate('asignado_a', 'nombre apellido correo');
};

export const actualizar = async (id, body) => {
  validarId(id);
  const datos = {};
  if (body.nombre_activo || body.nombre) datos.nombre_activo = String(body.nombre_activo || body.nombre).trim();
  if (body.serial_unico || body.serial) datos.serial_unico = String(body.serial_unico || body.serial).trim().toUpperCase();
  if (body.estado) {
    if (!ESTADOS_EQUIPO.includes(body.estado)) throw new HttpError(400, 'Estado inválido');
    datos.estado = body.estado;
  }
  if (body.observaciones !== undefined) datos.observaciones = String(body.observaciones).trim();
  if (body.asignado_a !== undefined) {
    datos.asignado_a = body.asignado_a ? validarId(body.asignado_a) : null;
    datos.fecha_entrega = datos.asignado_a ? new Date() : null;
  }
  if (body.asignado_por !== undefined) {
    datos.asignado_por = body.asignado_por ? String(body.asignado_por).trim() : null;
  }

  const eq = await Equipment.findByIdAndUpdate(id, datos, { new: true, runValidators: true })
    .populate('asignado_a', 'nombre apellido correo');
  if (!eq) throw new HttpError(404, 'Equipo no encontrado');
  return eq;
};

export const eliminar = async (id) => {
  const eq = await Equipment.findByIdAndDelete(validarId(id));
  if (!eq) throw new HttpError(404, 'Equipo no encontrado');
  return eq;
};
