import {
  listarMensajes, crearMensaje, actualizarMensaje, eliminarMensaje
} from '../services/mensaje.services.js';

export const getMensajes = async (req, res) => res.status(200).json(await listarMensajes(req.query));
export const postMensaje = async (req, res) => res.status(201).json(await crearMensaje(req.body));
export const patchMensaje = async (req, res) => res.status(200).json(await actualizarMensaje(req.params.id, req.body));
export const deleteMensaje = async (req, res) => {
  const m = await eliminarMensaje(req.params.id);
  res.status(200).json({ message: 'Mensaje eliminado', data: m });
};
