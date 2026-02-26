const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  obtenerTecnicos,
  obtenerTecnico,
  crearTecnico,
  actualizarTecnico,
  eliminarTecnico,
} = require('../controllers/tecnico.controller');
const { proteger } = require('../middlewares/auth.middleware');

// Todas las rutas requieren autenticación
router.use(proteger);

// Validaciones
const validarTecnico = [
  body('nombre')
    .notEmpty().withMessage('El nombre es obligatorio.')
    .isLength({ max: 100 }).withMessage('El nombre no puede superar 100 caracteres.'),
  body('especialidad')
    .notEmpty().withMessage('La especialidad es obligatoria.')
    .isLength({ max: 100 }).withMessage('La especialidad no puede superar 100 caracteres.'),
  body('email')
    .notEmpty().withMessage('El email es obligatorio.')
    .isEmail().withMessage('Por favor ingrese un email válido.'),
  body('telefono')
    .notEmpty().withMessage('El teléfono es obligatorio.')
    .isLength({ max: 20 }).withMessage('El teléfono no puede superar 20 caracteres.'),
];

const validarActualizacion = [
  body('nombre')
    .optional()
    .isLength({ max: 100 }).withMessage('El nombre no puede superar 100 caracteres.'),
  body('especialidad')
    .optional()
    .isLength({ max: 100 }).withMessage('La especialidad no puede superar 100 caracteres.'),
  body('email')
    .optional()
    .isEmail().withMessage('Por favor ingrese un email válido.'),
  body('telefono')
    .optional()
    .isLength({ max: 20 }).withMessage('El teléfono no puede superar 20 caracteres.'),
];

// @route  GET  /api/tecnicos
// @route  POST /api/tecnicos
router.route('/')
  .get(obtenerTecnicos)
  .post(validarTecnico, crearTecnico);

// @route  GET    /api/tecnicos/:id
// @route  PUT    /api/tecnicos/:id
// @route  DELETE /api/tecnicos/:id
router.route('/:id')
  .get(obtenerTecnico)
  .put(validarActualizacion, actualizarTecnico)
  .delete(eliminarTecnico);

module.exports = router;
