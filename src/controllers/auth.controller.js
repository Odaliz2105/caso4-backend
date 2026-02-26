const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const Usuario = require('../models/Usuario');

// Generar JWT
const generarToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
};

/**
 * @desc    Login de usuario
 * @route   POST /api/auth/login
 * @access  Público
 */
const login = async (req, res, next) => {
  try {
    // Validar campos del request
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errores.array()[0].msg,
        errores: errores.array(),
      });
    }

    const { email, clave } = req.body;

    // Buscar usuario con la clave (select: false en schema)
    const usuario = await Usuario.findOne({ email }).select('+clave');

    if (!usuario || !usuario.activo) {
      return res.status(401).json({
        success: false,
        message: 'Usuario o contraseña incorrectos.',
      });
    }

    // Verificar clave
    const claveCorrecta = await usuario.compararClave(clave);

    if (!claveCorrecta) {
      return res.status(401).json({
        success: false,
        message: 'Usuario o contraseña incorrectos.',
      });
    }

    // Generar token
    const token = generarToken(usuario._id);

    res.status(200).json({
      success: true,
      message: `Bienvenido, ${usuario.nombre}`,
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener perfil del usuario autenticado
 * @route   GET /api/auth/perfil
 * @access  Privado
 */
const obtenerPerfil = async (req, res, next) => {
  try {
    const usuario = await Usuario.findById(req.usuario._id);

    res.status(200).json({
      success: true,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        creadoEn: usuario.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Registrar nuevo usuario (solo admin)
 * @route   POST /api/auth/registrar
 * @access  Privado/Admin
 */
const registrar = async (req, res, next) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errores.array()[0].msg,
        errores: errores.array(),
      });
    }

    const { nombre, email, clave, rol } = req.body;

    const usuario = await Usuario.create({ nombre, email, clave, rol });

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente.',
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { login, obtenerPerfil, registrar };
