import mongoose from 'mongoose';
import Mensaje from '../model/mensaje.model.js';
import { HttpError } from '../middleware/errors.js';

const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'El id no es válido');
  return String(id);
};

export const listarMensajes = async (query = {}) => {
  const filtro = {};
  if (query.remitente) filtro.remitente = String(query.remitente).trim();
  if (query.destinatario) filtro.destinatario = String(query.destinatario).trim();
  return Mensaje.find(filtro).sort({ createdAt: 1 });
};

export const crearMensaje = async (body) => {
  const remitente = String(body?.remitente || '').trim();
  const destinatario = String(body?.destinatario || '').trim();
  const mensaje = String(body?.mensaje || body?.contenido || '').trim();

  if (!remitente || !destinatario || !mensaje) {
    throw new HttpError(400, 'remitente, destinatario y mensaje son obligatorios');
  }

  return Mensaje.create({ remitente, destinatario, mensaje, fecha: new Date() });
};

export const actualizarMensaje = async (id, body) => {
  validarId(id);
  const texto = String(body?.mensaje || body?.contenido || '').trim();
  if (!texto) throw new HttpError(400, 'El mensaje no puede estar vacío');

  const m = await Mensaje.findByIdAndUpdate(id, { mensaje: texto }, { new: true, runValidators: true });
  if (!m) throw new HttpError(404, 'Mensaje no encontrado');
  return m;
};

export const eliminarMensaje = async (id) => {
  const m = await Mensaje.findByIdAndDelete(validarId(id));
  if (!m) throw new HttpError(404, 'Mensaje no encontrado');
  return m;
};
