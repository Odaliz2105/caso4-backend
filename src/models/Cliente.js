const mongoose = require('mongoose');

const ClienteSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre o razón social es obligatorio'],
      trim: true,
      maxlength: [150, 'El nombre no puede superar 150 caracteres'],
    },
    contacto: {
      type: String,
      required: [true, 'El nombre del contacto es obligatorio'],
      trim: true,
      maxlength: [100, 'El contacto no puede superar 100 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Por favor ingrese un email válido'],
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true,
      maxlength: [20, 'El teléfono no puede superar 20 caracteres'],
    },
    direccion: {
      type: String,
      trim: true,
      maxlength: [200, 'La dirección no puede superar 200 caracteres'],
    },
    activo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: tickets de este cliente
ClienteSchema.virtual('tickets', {
  ref: 'Ticket',
  localField: '_id',
  foreignField: 'cliente',
});

module.exports = mongoose.model('Cliente', ClienteSchema);
