const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  obtenerClientes,
  obtenerCliente,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
} = require('../controllers/cliente.controller');
const { proteger } = require('../middlewares/auth.middleware');

router.use(proteger);

const validarCliente = [
  body('nombre')
    .notEmpty().withMessage('El nombre o razón social es obligatorio.')
    .isLength({ max: 150 }).withMessage('El nombre no puede superar 150 caracteres.'),
  body('contacto')
    .notEmpty().withMessage('El nombre del contacto es obligatorio.')
    .isLength({ max: 100 }).withMessage('El contacto no puede superar 100 caracteres.'),
  body('email')
    .notEmpty().withMessage('El email es obligatorio.')
    .isEmail().withMessage('Por favor ingrese un email válido.'),
  body('telefono')
    .notEmpty().withMessage('El teléfono es obligatorio.')
    .isLength({ max: 20 }).withMessage('El teléfono no puede superar 20 caracteres.'),
  body('direccion')
    .optional()
    .isLength({ max: 200 }).withMessage('La dirección no puede superar 200 caracteres.'),
];

const validarActualizacion = [
  body('nombre')
    .optional()
    .isLength({ max: 150 }).withMessage('El nombre no puede superar 150 caracteres.'),
  body('contacto')
    .optional()
    .isLength({ max: 100 }).withMessage('El contacto no puede superar 100 caracteres.'),
  body('email')
    .optional()
    .isEmail().withMessage('Por favor ingrese un email válido.'),
  body('telefono')
    .optional()
    .isLength({ max: 20 }).withMessage('El teléfono no puede superar 20 caracteres.'),
  body('direccion')
    .optional()
    .isLength({ max: 200 }).withMessage('La dirección no puede superar 200 caracteres.'),
];

router.route('/')
  .get(obtenerClientes)
  .post(validarCliente, crearCliente);

router.route('/:id')
  .get(obtenerCliente)
  .put(validarActualizacion, actualizarCliente)
  .delete(eliminarCliente);

module.exports = router;
