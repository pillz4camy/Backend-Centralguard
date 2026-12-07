import { getParqueaderoConfig, updateParqueaderoConfig } from '../services/parqueadero.services.js';

export const obtenerConfig = async (req, res) => res.status(200).json(await getParqueaderoConfig());
export const actualizarConfig = async (req, res) => res.status(200).json(await updateParqueaderoConfig(req.body));
