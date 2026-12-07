import { listarAdvertencias, crearAdvertencia, eliminarAdvertencia } from '../services/advertencia.services.js';

export const getAdvertencias = async (req, res) => res.status(200).json(await listarAdvertencias(req.query));
export const postAdvertencia = async (req, res) => res.status(201).json(await crearAdvertencia(req.body));
export const deleteAdvertencia = async (req, res) => {
  const adv = await eliminarAdvertencia(req.params.id);
  res.status(200).json({ message: 'Advertencia eliminada', data: adv });
};
