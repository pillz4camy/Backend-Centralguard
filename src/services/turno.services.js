import mongoose from 'mongoose';
import Turno, { ESTADOS_TURNO } from '../model/turno.model.js';
import User from '../model/user.model.js';
import { HttpError } from '../middleware/errors.js';

const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'El id no es válido');
  return String(id);
};

const validarEmpleadoVigilante = async (empleadoId, requester) => {
  if (requester?.rol !== 'supervisor') return;
  const empleado = await User.findById(empleadoId).select('rol');
  if (!empleado) throw new HttpError(404, 'Empleado no encontrado');
  if (empleado.rol !== 'vigilante') {
    throw new HttpError(403, "Los supervisores solo pueden gestionar turnos de usuarios con rol 'vigilante'");
  }
};

const validarTurnoDeVigilante = async (turnoId, requester) => {
  if (requester?.rol !== 'supervisor') return;
  const turno = await Turno.findById(turnoId).populate('empleado', 'rol');
  if (!turno) throw new HttpError(404, 'Turno no encontrado');
  if (turno.empleado?.rol !== 'vigilante') {
    throw new HttpError(403, "Los supervisores solo pueden gestionar turnos de usuarios con rol 'vigilante'");
  }
};

export const crearTurno = async (body, userId = null, requester = null) => {
  const { conjunto, empleado, puesto_vigilancia, fecha, hora_inicio, hora_fin, estado, observaciones } = body || {};

  const empleadoId = empleado || userId;
  if (!conjunto || !empleadoId || !puesto_vigilancia) {
    throw new HttpError(400, 'conjunto, empleado y puesto_vigilancia son obligatorios para crear un turno');
  }

  validarId(conjunto);
  validarId(empleadoId);
  validarId(puesto_vigilancia);
  await validarEmpleadoVigilante(empleadoId, requester);

  const estadoTurno = estado && ESTADOS_TURNO.includes(estado) ? estado : 'activo';

  const t = await Turno.create({
    conjunto,
    empleado: empleadoId,
    puesto_vigilancia,
    fecha: fecha ? new Date(fecha) : new Date(),
    hora_inicio: hora_inicio ? new Date(hora_inicio) : new Date(),
    hora_fin: hora_fin ? new Date(hora_fin) : null,
    estado: estadoTurno,
    observaciones: observaciones ? String(observaciones).trim() : ''
  });

  return Turno.findById(t._id)
    .populate('conjunto', 'nombre_conjunto nit')
    .populate('empleado', 'nombre apellido correo documento rol')
    .populate('puesto_vigilancia', 'nombre_identificador tipo_puesto');
};

export const listarTurnos = async (query = {}) => {
  const filtro = {};
  if (query.estado) {
    if (!ESTADOS_TURNO.includes(query.estado)) throw new HttpError(400, 'Estado de turno inválido');
    filtro.estado = query.estado;
  }
  if (query.conjunto) filtro.conjunto = validarId(query.conjunto);
  if (query.empleado) filtro.empleado = validarId(query.empleado);
  if (query.puesto) filtro.puesto_vigilancia = validarId(query.puesto);

  return Turno.find(filtro)
    .populate('conjunto', 'nombre_conjunto nit')
    .populate('empleado', 'nombre apellido correo documento rol')
    .populate('puesto_vigilancia', 'nombre_identificador tipo_puesto')
    .sort({ fecha: -1, createdAt: -1 });
};

export const obtenerTurno = async (id) => {
  const t = await Turno.findById(validarId(id))
    .populate('conjunto', 'nombre_conjunto nit direccion')
    .populate('empleado', 'nombre apellido correo documento rol')
    .populate('puesto_vigilancia', 'nombre_identificador tipo_puesto');

  if (!t) throw new HttpError(404, 'Turno no encontrado');
  return t;
};

export const actualizarTurno = async (id, body, requester = null) => {
  validarId(id);
  await validarTurnoDeVigilante(id, requester);

  const datos = {};
  if (body.conjunto) datos.conjunto = validarId(body.conjunto);
  if (body.empleado) {
    datos.empleado = validarId(body.empleado);
    await validarEmpleadoVigilante(datos.empleado, requester);
  }
  if (body.puesto_vigilancia) datos.puesto_vigilancia = validarId(body.puesto_vigilancia);
  if (body.fecha) datos.fecha = new Date(body.fecha);
  if (body.hora_inicio) datos.hora_inicio = new Date(body.hora_inicio);
  if (body.hora_fin !== undefined) datos.hora_fin = body.hora_fin ? new Date(body.hora_fin) : null;
  if (body.observaciones !== undefined) datos.observaciones = String(body.observaciones).trim();
  if (body.estado) {
    if (!ESTADOS_TURNO.includes(body.estado)) throw new HttpError(400, 'Estado inválido');
    datos.estado = body.estado;
  }

  const t = await Turno.findByIdAndUpdate(id, datos, { new: true, runValidators: true })
    .populate('conjunto', 'nombre_conjunto nit')
    .populate('empleado', 'nombre apellido correo documento rol')
    .populate('puesto_vigilancia', 'nombre_identificador tipo_puesto');

  if (!t) throw new HttpError(404, 'Turno no encontrado');
  return t;
};

export const finalizarTurno = async (id, requester = null) => {
  validarId(id);
  await validarTurnoDeVigilante(id, requester);

  const t = await Turno.findByIdAndUpdate(
    id, 
    { estado: 'finalizado', hora_fin: new Date() }, 
    { new: true, runValidators: true }
  )
    .populate('conjunto', 'nombre_conjunto nit')
    .populate('empleado', 'nombre apellido correo documento rol')
    .populate('puesto_vigilancia', 'nombre_identificador tipo_puesto');

  if (!t) throw new HttpError(404, 'Turno no encontrado');
  return t;
};

export const eliminarTurno = async (id, requester = null) => {
  validarId(id);
  await validarTurnoDeVigilante(id, requester);

  const t = await Turno.findByIdAndDelete(id);
  if (!t) throw new HttpError(404, 'Turno no encontrado');
  return t;
};
