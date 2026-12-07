import mongoose from 'mongoose';
import User, { ROLES_USUARIO } from '../model/user.model.js';
import { HttpError } from '../middleware/errors.js';
import { normalizarRol } from '../middleware/auth.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'El id no es válido');
  return String(id);
};

const validarRolPermitido = (rol) => {
  const rolNormalizado = normalizarRol(rol);
  if (!ROLES_USUARIO.includes(rolNormalizado)) {
    throw new HttpError(400, "Rol inválido. Solo se permite 'administrador', 'vigilante' o 'supervisor'");
  }
  return rolNormalizado;
};

const validarObjetivoSupervisor = async (id, requester) => {
  const usuario = await User.findById(id);
  if (!usuario) throw new HttpError(404, 'Usuario no encontrado');
  if (requester?.rol === 'supervisor' && usuario.rol !== 'vigilante') {
    throw new HttpError(403, "Los supervisores solo pueden gestionar usuarios con rol 'vigilante'");
  }
  return usuario;
};

export const registrar = async (body, esAdmin = false) => {
  const { nombre, apellido, correo, contrasenia, documento, telefono, rol, estado_registro } = body || {};

  const docNumero = typeof documento === 'object' ? documento?.numero : documento;
  const docTipo = typeof documento === 'object' ? (documento?.tipo || 'CC') : 'CC';

  if (!nombre || !apellido || !correo || !contrasenia || !docNumero) {
    throw new HttpError(400, 'Nombre, apellido, correo, contraseña y número de documento son obligatorios');
  }

  const email = correo.toLowerCase().trim();
  const existe = await User.findOne({ correo: email });
  if (existe) throw new HttpError(400, 'El correo ya está registrado');

  const passwordHash = await bcrypt.hash(contrasenia, 10);

  // Asignación de rol: 'administrador', 'vigilante' o 'supervisor'. Por defecto 'vigilante'.
  const rolNormalizado = rol ? normalizarRol(rol) : '';
  const rolAsignado = ROLES_USUARIO.includes(rolNormalizado) ? rolNormalizado : 'vigilante';

  const esPendiente = !esAdmin && estado_registro === 'pendiente';
  const estadoFinal = ['pendiente', 'aprobado', 'rechazado'].includes(estado_registro)
    ? (esAdmin ? estado_registro : (esPendiente ? 'pendiente' : 'aprobado'))
    : 'aprobado';
  const activoFinal = estadoFinal === 'aprobado';

  let telefonoData;
  if (telefono) {
    if (typeof telefono === 'object') {
      telefonoData = {
        tipo: telefono.tipo || 'móvil',
        numero: String(telefono.numero || '').trim()
      };
    } else {
      telefonoData = {
        tipo: 'móvil',
        numero: String(telefono).trim()
      };
    }
  }

  const usuario = await User.create({
    nombre: nombre.trim(),
    apellido: apellido.trim(),
    correo: email,
    contrasenia: passwordHash,
    documento: {
      tipo: docTipo,
      numero: String(docNumero).trim()
    },
    telefono: telefonoData,
    rol: rolAsignado,
    estado_registro: estadoFinal,
    activo: activoFinal
  });

  const obj = usuario.toObject();
  delete obj.contrasenia;
  return obj;
};

export const login = async (body) => {
  const { correo, contrasenia } = body || {};
  if (!correo || !contrasenia) throw new HttpError(400, 'Correo y contraseña requeridos');

  const usuario = await User.findOne({ correo: correo.toLowerCase().trim() });
  if (!usuario) throw new HttpError(401, 'Credenciales inválidas');

  const match = await bcrypt.compare(contrasenia, usuario.contrasenia);
  if (!match) throw new HttpError(401, 'Credenciales inválidas');

  if (usuario.estado_registro === 'rechazado') {
    throw new HttpError(403, 'Tu registro fue rechazado por el administrador.');
  }
  if (usuario.estado_registro === 'pendiente' || usuario.activo === false) {
    throw new HttpError(403, 'Tu cuenta está en revisión (pendiente de aprobación por el administrador).');
  }

  const token = jwt.sign(
    { id: usuario._id, rol: usuario.rol, correo: usuario.correo },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  return { 
    token, 
    usuario: { 
      id: usuario._id, 
      nombre: usuario.nombre, 
      apellido: usuario.apellido,
      correo: usuario.correo, 
      rol: usuario.rol 
    } 
  };
};

export const recuperarContrasenia = async (body) => {
  const { correo, nombre, apellido, nueva_contrasenia } = body || {};
  if (!correo || !nombre || !apellido || !nueva_contrasenia) {
    throw new HttpError(400, 'Correo, nombre, apellido y nueva contraseña son obligatorios');
  }
  if (String(nueva_contrasenia).length < 6) {
    throw new HttpError(400, 'La nueva contraseña debe tener al menos 6 caracteres');
  }

  const usuario = await User.findOne({ correo: String(correo).toLowerCase().trim() });
  if (!usuario) throw new HttpError(404, 'No se encontró una cuenta con ese correo');

  const nomOk = usuario.nombre.trim().toLowerCase() === String(nombre).trim().toLowerCase();
  const apeOk = usuario.apellido.trim().toLowerCase() === String(apellido).trim().toLowerCase();
  if (!nomOk || !apeOk) {
    throw new HttpError(400, 'Los datos de nombre o apellido no coinciden con la cuenta');
  }

  usuario.contrasenia = await bcrypt.hash(String(nueva_contrasenia), 10);
  await usuario.save();
  return { message: 'Contraseña actualizada correctamente' };
};

export const perfil = async (id) => {
  const u = await User.findById(validarId(id)).select('-contrasenia');
  if (!u) throw new HttpError(404, 'Usuario no encontrado');
  return u;
};

export const listar = async (query = {}, requester = null) => {
  const filtro = {};
  const esSupervisor = requester?.rol === 'supervisor';

  if (query.rol) {
    const rolNormalizado = validarRolPermitido(query.rol);
    if (esSupervisor && rolNormalizado !== 'vigilante') {
      throw new HttpError(403, "Los supervisores solo pueden consultar usuarios con rol 'vigilante'");
    }
    filtro.rol = rolNormalizado;
  } else if (esSupervisor) {
    filtro.rol = 'vigilante';
  }
  if (query.activo !== undefined) filtro.activo = query.activo === 'true';
  if (query.estado_registro) filtro.estado_registro = query.estado_registro;

  return User.find(filtro).select('-contrasenia').sort({ createdAt: -1 });
};

export const actualizar = async (id, body, requester = null) => {
  validarId(id);
  await validarObjetivoSupervisor(id, requester);

  const datos = {};
  if (body.nombre) datos.nombre = body.nombre.trim();
  if (body.apellido) datos.apellido = body.apellido.trim();
  if (body.correo) datos.correo = body.correo.toLowerCase().trim();
  if (body.documento) {
    const docNumero = typeof body.documento === 'object' ? body.documento.numero : body.documento;
    const docTipo = typeof body.documento === 'object' ? (body.documento.tipo || 'CC') : 'CC';
    datos.documento = { tipo: docTipo, numero: String(docNumero).trim() };
  }
  if (body.telefono) {
    if (typeof body.telefono === 'object') {
      datos.telefono = {
        tipo: body.telefono.tipo || 'móvil',
        numero: String(body.telefono.numero || '').trim()
      };
    } else {
      datos.telefono = {
        tipo: 'móvil',
        numero: String(body.telefono).trim()
      };
    }
  }
  if (body.activo !== undefined) datos.activo = Boolean(body.activo);
  if (body.estado_registro && ['pendiente', 'aprobado', 'rechazado'].includes(body.estado_registro)) {
    datos.estado_registro = body.estado_registro;
  }
  if (body.rol) {
    const rolNormalizado = validarRolPermitido(body.rol);
    if (requester?.rol === 'supervisor' && rolNormalizado !== 'vigilante') {
      throw new HttpError(403, "Los supervisores no pueden asignar roles distintos a 'vigilante'");
    }
    datos.rol = rolNormalizado;
  }
  if (body.contrasenia) datos.contrasenia = await bcrypt.hash(body.contrasenia, 10);

  const u = await User.findByIdAndUpdate(id, datos, { new: true, runValidators: true }).select('-contrasenia');
  if (!u) throw new HttpError(404, 'Usuario no encontrado');
  return u;
};

export const eliminar = async (id, requester = null) => {
  validarId(id);
  await validarObjetivoSupervisor(id, requester);

  const u = await User.findByIdAndDelete(id);
  if (!u) throw new HttpError(404, 'Usuario no encontrado');
  return u;
};
