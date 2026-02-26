const { validationResult } = require('express-validator');
const Tecnico = require('../models/Tecnico');
const Ticket = require('../models/Ticket');

/**
 * @desc    Obtener todos los técnicos
 * @route   GET /api/tecnicos
 * @access  Privado
 */
const obtenerTecnicos = async (req, res, next) => {
  try {
    const { activo, buscar, pagina = 1, limite = 10 } = req.query;

    const filtro = {};
    if (activo !== undefined) filtro.activo = activo === 'true';
    if (buscar) {
      filtro.$or = [
        { nombre: { $regex: buscar, $options: 'i' } },
        { especialidad: { $regex: buscar, $options: 'i' } },
        { email: { $regex: buscar, $options: 'i' } },
      ];
    }

    const skip = (Number(pagina) - 1) * Number(limite);
    const total = await Tecnico.countDocuments(filtro);
    const tecnicos = await Tecnico.find(filtro)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limite));

    res.status(200).json({
      success: true,
      total,
      pagina: Number(pagina),
      paginas: Math.ceil(total / Number(limite)),
      data: tecnicos,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener un técnico por ID
 * @route   GET /api/tecnicos/:id
 * @access  Privado
 */
const obtenerTecnico = async (req, res, next) => {
  try {
    const tecnico = await Tecnico.findById(req.params.id).populate(
      'tickets',
      'titulo estado prioridad fechaApertura'
    );

    if (!tecnico) {
      return res
        .status(404)
        .json({ success: false, message: 'Técnico no encontrado.' });
    }

    res.status(200).json({ success: true, data: tecnico });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Crear técnico
 * @route   POST /api/tecnicos
 * @access  Privado
 */
const crearTecnico = async (req, res, next) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errores.array()[0].msg,
        errores: errores.array(),
      });
    }

    const tecnico = await Tecnico.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Técnico registrado exitosamente.',
      data: tecnico,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Actualizar técnico
 * @route   PUT /api/tecnicos/:id
 * @access  Privado
 */
const actualizarTecnico = async (req, res, next) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errores.array()[0].msg,
        errores: errores.array(),
      });
    }

    const tecnico = await Tecnico.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!tecnico) {
      return res
        .status(404)
        .json({ success: false, message: 'Técnico no encontrado.' });
    }

    res.status(200).json({
      success: true,
      message: 'Técnico actualizado exitosamente.',
      data: tecnico,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Eliminar técnico (soft delete)
 * @route   DELETE /api/tecnicos/:id
 * @access  Privado
 */
const eliminarTecnico = async (req, res, next) => {
  try {
    const tecnico = await Tecnico.findById(req.params.id);

    if (!tecnico) {
      return res
        .status(404)
        .json({ success: false, message: 'Técnico no encontrado.' });
    }

    // Verificar si tiene tickets activos
    const ticketsActivos = await Ticket.countDocuments({
      tecnicos: req.params.id,
      estado: { $in: ['pendiente', 'en_proceso'] },
    });

    if (ticketsActivos > 0) {
      return res.status(400).json({
        success: false,
        message: `No se puede eliminar. El técnico tiene ${ticketsActivos} ticket(s) activo(s).`,
      });
    }

    // Soft delete
    tecnico.activo = false;
    await tecnico.save();

    res.status(200).json({
      success: true,
      message: 'Técnico desactivado exitosamente.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerTecnicos,
  obtenerTecnico,
  crearTecnico,
  actualizarTecnico,
  eliminarTecnico,
};
