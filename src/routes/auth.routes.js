const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const { login, obtenerPerfil, registrar } = require('../controllers/auth.controller');
const { proteger, autorizar } = require('../middlewares/auth.middleware');

// Validaciones login
const validarLogin = [
  body('email')
    .notEmpty().withMessage('El email es obligatorio.')
    .isEmail().withMessage('Por favor ingrese un email válido.'),
  body('clave')
    .notEmpty().withMessage('La clave es obligatoria.')
    .isLength({ min: 6 }).withMessage('La clave debe tener al menos 6 caracteres.'),
];

// Validaciones registro
const validarRegistro = [
  body('nombre')
    .notEmpty().withMessage('El nombre es obligatorio.')
    .isLength({ max: 100 }).withMessage('El nombre no puede superar 100 caracteres.'),
  body('email')
    .notEmpty().withMessage('El email es obligatorio.')
    .isEmail().withMessage('Por favor ingrese un email válido.'),
  body('clave')
    .notEmpty().withMessage('La clave es obligatoria.')
    .isLength({ min: 6 }).withMessage('La clave debe tener al menos 6 caracteres.'),
  body('rol')
    .optional()
    .isIn(['admin', 'usuario']).withMessage('Rol no válido.'),
];

// @route  POST /api/auth/login
router.post('/login', validarLogin, login);

// @route  GET /api/auth/perfil
router.get('/perfil', proteger, obtenerPerfil);

// @route  POST /api/auth/registrar (solo admin)
router.post('/registrar', proteger, autorizar('admin'), validarRegistro, registrar);

module.exports = router;
