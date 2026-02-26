const { validationResult } = require('express-validator');
const Ticket = require('../models/Ticket');
const Cliente = require('../models/Cliente');
const Tecnico = require('../models/Tecnico');

/**
 * @desc    Obtener todos los tickets
 * @route   GET /api/tickets
 * @access  Privado
 */
const obtenerTickets = async (req, res, next) => {
  try {
    const {
      estado,
      prioridad,
      cliente,
      tecnico,
      buscar,
      pagina = 1,
      limite = 10,
    } = req.query;

    const filtro = {};
    if (estado) filtro.estado = estado;
    if (prioridad) filtro.prioridad = prioridad;
    if (cliente) filtro.cliente = cliente;
    if (tecnico) filtro.tecnicos = tecnico;
    if (buscar) {
      filtro.$or = [
        { titulo: { $regex: buscar, $options: 'i' } },
        { descripcion: { $regex: buscar, $options: 'i' } },
      ];
    }

    const skip = (Number(pagina) - 1) * Number(limite);
    const total = await Ticket.countDocuments(filtro);

    const tickets = await Ticket.find(filtro)
      .populate('cliente', 'nombre contacto email telefono')
      .populate('tecnicos', 'nombre especialidad email')
      .populate('creadoPor', 'nombre email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limite));

    res.status(200).json({
      success: true,
      total,
      pagina: Number(pagina),
      paginas: Math.ceil(total / Number(limite)),
      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener un ticket por ID
 * @route   GET /api/tickets/:id
 * @access  Privado
 */
const obtenerTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('cliente', 'nombre contacto email telefono direccion')
      .populate('tecnicos', 'nombre especialidad email telefono')
      .populate('creadoPor', 'nombre email');

    if (!ticket) {
      return res
        .status(404)
        .json({ success: false, message: 'Ticket no encontrado.' });
    }

    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Crear ticket
 * @route   POST /api/tickets
 * @access  Privado
 */
const crearTicket = async (req, res, next) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errores.array()[0].msg,
        errores: errores.array(),
      });
    }

    const { titulo, descripcion, prioridad, estado, cliente, tecnicos, notas } =
      req.body;

    // Verificar que el cliente existe y está activo
    const clienteExiste = await Cliente.findOne({ _id: cliente, activo: true });
    if (!clienteExiste) {
      return res.status(400).json({
        success: false,
        message: 'El cliente especificado no existe o está inactivo.',
      });
    }

    // Verificar que los técnicos existen y están activos
    if (tecnicos && tecnicos.length > 0) {
      const tecnicosValidos = await Tecnico.countDocuments({
        _id: { $in: tecnicos },
        activo: true,
      });

      if (tecnicosValidos !== tecnicos.length) {
        return res.status(400).json({
          success: false,
          message: 'Uno o más técnicos especificados no existen o están inactivos.',
        });
      }
    }

    const ticket = await Ticket.create({
      titulo,
      descripcion,
      prioridad,
      estado,
      cliente,
      tecnicos: tecnicos || [],
      notas,
      creadoPor: req.usuario._id,
    });

    // Populate para respuesta completa
    await ticket.populate([
      { path: 'cliente', select: 'nombre contacto email' },
      { path: 'tecnicos', select: 'nombre especialidad email' },
      { path: 'creadoPor', select: 'nombre email' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Ticket creado exitosamente.',
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Actualizar ticket
 * @route   PUT /api/tickets/:id
 * @access  Privado
 */
const actualizarTicket = async (req, res, next) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errores.array()[0].msg,
        errores: errores.array(),
      });
    }

    const { cliente, tecnicos } = req.body;

    // Verificar cliente si se está cambiando
    if (cliente) {
      const clienteExiste = await Cliente.findOne({ _id: cliente, activo: true });
      if (!clienteExiste) {
        return res.status(400).json({
          success: false,
          message: 'El cliente especificado no existe o está inactivo.',
        });
      }
    }

    // Verificar técnicos si se están cambiando
    if (tecnicos && tecnicos.length > 0) {
      const tecnicosValidos = await Tecnico.countDocuments({
        _id: { $in: tecnicos },
        activo: true,
      });

      if (tecnicosValidos !== tecnicos.length) {
        return res.status(400).json({
          success: false,
          message: 'Uno o más técnicos especificados no existen o están inactivos.',
        });
      }
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('cliente', 'nombre contacto email')
      .populate('tecnicos', 'nombre especialidad email')
      .populate('creadoPor', 'nombre email');

    if (!ticket) {
      return res
        .status(404)
        .json({ success: false, message: 'Ticket no encontrado.' });
    }

    res.status(200).json({
      success: true,
      message: 'Ticket actualizado exitosamente.',
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Eliminar ticket
 * @route   DELETE /api/tickets/:id
 * @access  Privado
 */
const eliminarTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res
        .status(404)
        .json({ success: false, message: 'Ticket no encontrado.' });
    }

    // No permitir eliminar tickets activos
    if (ticket.estado === 'pendiente' || ticket.estado === 'en_proceso') {
      return res.status(400).json({
        success: false,
        message: 'No se puede eliminar un ticket pendiente o en proceso. Ciérrelo primero.',
      });
    }

    await ticket.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Ticket eliminado exitosamente.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Estadísticas de tickets
 * @route   GET /api/tickets/estadisticas
 * @access  Privado
 */
const estadisticasTickets = async (req, res, next) => {
  try {
    const stats = await Ticket.aggregate([
      {
        $group: {
          _id: '$estado',
          total: { $sum: 1 },
        },
      },
    ]);

    const porPrioridad = await Ticket.aggregate([
      {
        $group: {
          _id: '$prioridad',
          total: { $sum: 1 },
        },
      },
    ]);

    const totalTickets = await Ticket.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        total: totalTickets,
        porEstado: stats,
        porPrioridad,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerTickets,
  obtenerTicket,
  crearTicket,
  actualizarTicket,
  eliminarTicket,
  estadisticasTickets,
};
