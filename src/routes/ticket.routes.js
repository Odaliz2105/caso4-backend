const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  obtenerTickets,
  obtenerTicket,
  crearTicket,
  actualizarTicket,
  eliminarTicket,
  estadisticasTickets,
} = require('../controllers/ticket.controller');
const { proteger } = require('../middlewares/auth.middleware');

router.use(proteger);

const validarTicket = [
  body('titulo')
    .notEmpty().withMessage('El título es obligatorio.')
    .isLength({ max: 150 }).withMessage('El título no puede superar 150 caracteres.'),
  body('descripcion')
    .notEmpty().withMessage('La descripción es obligatoria.')
    .isLength({ max: 1000 }).withMessage('La descripción no puede superar 1000 caracteres.'),
  body('cliente')
    .notEmpty().withMessage('El cliente es obligatorio.')
    .isMongoId().withMessage('ID de cliente no válido.'),
  body('tecnicos')
    .optional()
    .isArray().withMessage('Los técnicos deben ser un arreglo.')
    .custom((arr) => arr.every((id) => /^[0-9a-fA-F]{24}$/.test(id)))
    .withMessage('Uno o más IDs de técnicos no son válidos.'),
  body('prioridad')
    .optional()
    .isIn(['baja', 'media', 'alta', 'critica']).withMessage('Prioridad no válida.'),
  body('estado')
    .optional()
    .isIn(['pendiente', 'en_proceso', 'resuelto', 'cerrado']).withMessage('Estado no válido.'),
  body('notas')
    .optional()
    .isLength({ max: 500 }).withMessage('Las notas no pueden superar 500 caracteres.'),
];

const validarActualizacion = [
  body('titulo')
    .optional()
    .isLength({ max: 150 }).withMessage('El título no puede superar 150 caracteres.'),
  body('descripcion')
    .optional()
    .isLength({ max: 1000 }).withMessage('La descripción no puede superar 1000 caracteres.'),
  body('cliente')
    .optional()
    .isMongoId().withMessage('ID de cliente no válido.'),
  body('tecnicos')
    .optional()
    .isArray().withMessage('Los técnicos deben ser un arreglo.')
    .custom((arr) => arr.every((id) => /^[0-9a-fA-F]{24}$/.test(id)))
    .withMessage('Uno o más IDs de técnicos no son válidos.'),
  body('prioridad')
    .optional()
    .isIn(['baja', 'media', 'alta', 'critica']).withMessage('Prioridad no válida.'),
  body('estado')
    .optional()
    .isIn(['pendiente', 'en_proceso', 'resuelto', 'cerrado']).withMessage('Estado no válido.'),
  body('notas')
    .optional()
    .isLength({ max: 500 }).withMessage('Las notas no pueden superar 500 caracteres.'),
];

// Estadísticas (antes de /:id para evitar conflicto)
router.get('/estadisticas', estadisticasTickets);

router.route('/')
  .get(obtenerTickets)
  .post(validarTicket, crearTicket);

router.route('/:id')
  .get(obtenerTicket)
  .put(validarActualizacion, actualizarTicket)
  .delete(eliminarTicket);

module.exports = router;
