const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
      maxlength: [150, 'El título no puede superar 150 caracteres'],
    },
    descripcion: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
      trim: true,
      maxlength: [1000, 'La descripción no puede superar 1000 caracteres'],
    },
    estado: {
      type: String,
      enum: {
        values: ['pendiente', 'en_proceso', 'resuelto', 'cerrado'],
        message: 'Estado no válido. Use: pendiente, en_proceso, resuelto, cerrado',
      },
      default: 'pendiente',
    },
    prioridad: {
      type: String,
      enum: {
        values: ['baja', 'media', 'alta', 'critica'],
        message: 'Prioridad no válida. Use: baja, media, alta, critica',
      },
      default: 'media',
    },
    // Relación: un ticket pertenece a un cliente
    cliente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cliente',
      required: [true, 'El cliente es obligatorio'],
    },
    // Relación: un ticket puede tener varios técnicos asignados
    // (un cliente puede solicitar varios tickets con varios técnicos)
    tecnicos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tecnico',
      },
    ],
    fechaApertura: {
      type: Date,
      default: Date.now,
    },
    fechaCierre: {
      type: Date,
      default: null,
    },
    notas: {
      type: String,
      trim: true,
      maxlength: [500, 'Las notas no pueden superar 500 caracteres'],
    },
    creadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
    },
  },
  {
    timestamps: true,
  }
);

// Middleware: al resolver o cerrar ticket, registrar fecha de cierre (save)
TicketSchema.pre('save', function (next) {
  if ((this.estado === 'resuelto' || this.estado === 'cerrado') && !this.fechaCierre) {
    this.fechaCierre = new Date();
  }
  if (this.estado === 'pendiente' || this.estado === 'en_proceso') {
    this.fechaCierre = null;
  }
  next();
});

// Middleware: al usar findByIdAndUpdate también actualizar fechaCierre
TicketSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update.estado === 'resuelto' || update.estado === 'cerrado') {
    update.fechaCierre = new Date();
  }
  if (update.estado === 'pendiente' || update.estado === 'en_proceso') {
    update.fechaCierre = null;
  }
  next();
});

module.exports = mongoose.model('Ticket', TicketSchema);