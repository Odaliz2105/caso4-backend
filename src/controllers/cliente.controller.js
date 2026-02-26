const { validationResult } = require('express-validator');
const Cliente = require('../models/Cliente');
const Ticket = require('../models/Ticket');

/**
 * @desc    Obtener todos los clientes
 * @route   GET /api/clientes
 * @access  Privado
 */
const obtenerClientes = async (req, res, next) => {
  try {
    const { activo, buscar, pagina = 1, limite = 10 } = req.query;

    const filtro = {};
    if (activo !== undefined) filtro.activo = activo === 'true';
    if (buscar) {
      filtro.$or = [
        { nombre: { $regex: buscar, $options: 'i' } },
        { contacto: { $regex: buscar, $options: 'i' } },
        { email: { $regex: buscar, $options: 'i' } },
      ];
    }

    const skip = (Number(pagina) - 1) * Number(limite);
    const total = await Cliente.countDocuments(filtro);
    const clientes = await Cliente.find(filtro)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limite));

    res.status(200).json({
      success: true,
      total,
      pagina: Number(pagina),
      paginas: Math.ceil(total / Number(limite)),
      data: clientes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener un cliente por ID
 * @route   GET /api/clientes/:id
 * @access  Privado
 */
const obtenerCliente = async (req, res, next) => {
  try {
    const cliente = await Cliente.findById(req.params.id).populate(
      'tickets',
      'titulo estado prioridad fechaApertura tecnicos'
    );

    if (!cliente) {
      return res
        .status(404)
        .json({ success: false, message: 'Cliente no encontrado.' });
    }

    res.status(200).json({ success: true, data: cliente });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Crear cliente
 * @route   POST /api/clientes
 * @access  Privado
 */
const crearCliente = async (req, res, next) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errores.array()[0].msg,
        errores: errores.array(),
      });
    }

    const cliente = await Cliente.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Cliente registrado exitosamente.',
      data: cliente,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Actualizar cliente
 * @route   PUT /api/clientes/:id
 * @access  Privado
 */
const actualizarCliente = async (req, res, next) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errores.array()[0].msg,
        errores: errores.array(),
      });
    }

    const cliente = await Cliente.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!cliente) {
      return res
        .status(404)
        .json({ success: false, message: 'Cliente no encontrado.' });
    }

    res.status(200).json({
      success: true,
      message: 'Cliente actualizado exitosamente.',
      data: cliente,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Eliminar cliente (soft delete)
 * @route   DELETE /api/clientes/:id
 * @access  Privado
 */
const eliminarCliente = async (req, res, next) => {
  try {
    const cliente = await Cliente.findById(req.params.id);

    if (!cliente) {
      return res
        .status(404)
        .json({ success: false, message: 'Cliente no encontrado.' });
    }

    // Verificar tickets activos
    const ticketsActivos = await Ticket.countDocuments({
      cliente: req.params.id,
      estado: { $in: ['pendiente', 'en_proceso'] },
    });

    if (ticketsActivos > 0) {
      return res.status(400).json({
        success: false,
        message: `No se puede eliminar. El cliente tiene ${ticketsActivos} ticket(s) activo(s).`,
      });
    }

    // Soft delete
    cliente.activo = false;
    await cliente.save();

    res.status(200).json({
      success: true,
      message: 'Cliente desactivado exitosamente.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerClientes,
  obtenerCliente,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
};
