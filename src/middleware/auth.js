import jwt from 'jsonwebtoken';
import { HttpError } from './errors.js';

export const ROLES = ['administrador', 'vigilante', 'supervisor'];

// Normaliza el rol por si viene como "admin" u otros formatos
export const normalizarRol = (r) => {
  const x = String(r || '').trim().toLowerCase();
  return x === 'admin' ? 'administrador' : x;
};

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Acceso denegado. No se proporcionó un token de autenticación.' 
    });
  }

  try {
    const secretKey = process.env.JWT_SECRET || 'clave_secreta_centralguard_2026';
    const verified = jwt.verify(token, secretKey);
    
    const userId = String(verified.id || verified.idusuario || '');
    req.user = {
      ...verified,
      id: userId,
      idusuario: userId,
      rol: normalizarRol(verified.rol)
    };
    
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token inválido o expirado.' 
    });
  }
};


export const requireAuth = verifyToken;

export const requireRol = (...permitidos) => (req, res, next) =>
  permitidos.includes(req.user?.rol)
    ? next()
    : next(new HttpError(403, `Solo ${permitidos.join(' o ')} pueden hacer esto`));

export const esGestion = (user) => ['administrador', 'supervisor'].includes(user?.rol);
