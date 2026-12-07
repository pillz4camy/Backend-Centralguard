import mongoose from 'mongoose';
import Vehiculo from '../model/vehiculo.model.js';
import { HttpError } from '../middleware/errors.js';

const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'El id no es válido');
  return String(id);
};

export const crearVehiculo = async (body) => {
  const { placa, tipo, marca, modelo, color, es_fijo, propietario, destino, parqueadero, activo } = body || {};
  if (!placa) throw new HttpError(400, 'La placa es obligatoria');

  const placaLimpia = String(placa).trim().toUpperCase();
  const existente = await Vehiculo.findOne({ placa: placaLimpia });

  if (existente) {
    if (!existente.es_fijo && es_fijo) {
      existente.tipo = tipo || existente.tipo;
      existente.es_fijo = true;
      existente.propietario = propietario ? String(propietario).trim() : existente.propietario;
      existente.destino = destino ? String(destino).trim() : existente.destino;
      existente.parqueadero = parqueadero ? String(parqueadero).trim() : existente.parqueadero;
      existente.activo = activo !== undefined ? Boolean(activo) : true;
      return existente.save();
    }
    throw new HttpError(400, `Ya existe un vehículo registrado con la placa ${placaLimpia}`);
  }

  return Vehiculo.create({
    placa: placaLimpia,
    tipo: tipo || 'automóvil',
    marca: marca ? String(marca).trim() : '',
    modelo: modelo ? String(modelo).trim() : '',
    color: color ? String(color).trim() : '',
    es_fijo: Boolean(es_fijo),
    propietario: propietario ? String(propietario).trim() : '',
    destino: destino ? String(destino).trim() : '',
    parqueadero: parqueadero ? String(parqueadero).trim() : '',
    activo: activo !== undefined ? Boolean(activo) : true,
  });
};

export const listarVehiculos = async (query = {}) => {
  const filtro = {};
  if (query.placa) {
    if (typeof query.placa !== 'string') throw new HttpError(400, 'placa debe ser texto');
    filtro.placa = new RegExp(query.placa.trim().toUpperCase(), 'i');
  }
  if (query.tipo) filtro.tipo = query.tipo;
  if (query.es_fijo !== undefined) filtro.es_fijo = query.es_fijo === 'true';
  if (query.activo !== undefined) filtro.activo = query.activo === 'true';

  return Vehiculo.find(filtro).sort({ createdAt: -1 });
};

export const obtenerVehiculo = async (id) => {
  const v = await Vehiculo.findById(validarId(id));
  if (!v) throw new HttpError(404, 'Vehículo no encontrado');
  return v;
};

export const actualizarVehiculo = async (id, body) => {
  validarId(id);
  const datos = {};
  if (body.placa) datos.placa = String(body.placa).trim().toUpperCase();
  if (body.tipo) datos.tipo = body.tipo;
  if (body.marca !== undefined) datos.marca = String(body.marca).trim();
  if (body.modelo !== undefined) datos.modelo = String(body.modelo).trim();
  if (body.color !== undefined) datos.color = String(body.color).trim();
  if (body.es_fijo !== undefined) datos.es_fijo = Boolean(body.es_fijo);
  if (body.propietario !== undefined) datos.propietario = String(body.propietario).trim();
  if (body.destino !== undefined) datos.destino = String(body.destino).trim();
  if (body.parqueadero !== undefined) datos.parqueadero = String(body.parqueadero).trim();
  if (body.activo !== undefined) datos.activo = Boolean(body.activo);

  const v = await Vehiculo.findByIdAndUpdate(id, datos, { new: true, runValidators: true });
  if (!v) throw new HttpError(404, 'Vehículo no encontrado');
  return v;
};

export const eliminarVehiculo = async (id) => {
  const v = await Vehiculo.findByIdAndDelete(validarId(id));
  if (!v) throw new HttpError(404, 'Vehículo no encontrado');
  return v;
};
