const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UsuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      maxlength: [100, 'El nombre no puede superar 100 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Por favor ingrese un email válido'],
    },
    clave: {
      type: String,
      required: [true, 'La clave es obligatoria'],
      minlength: [6, 'La clave debe tener al menos 6 caracteres'],
      select: false, // No se devuelve en queries por defecto
    },
    rol: {
      type: String,
      enum: ['admin', 'usuario'],
      default: 'usuario',
    },
    activo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hashear clave antes de guardar
UsuarioSchema.pre('save', async function (next) {
  if (!this.isModified('clave')) return next();
  const salt = await bcrypt.genSalt(10);
  this.clave = await bcrypt.hash(this.clave, salt);
  next();
});

// Método para comparar contraseñas
UsuarioSchema.methods.compararClave = async function (claveIngresada) {
  return await bcrypt.compare(claveIngresada, this.clave);
};

module.exports = mongoose.model('Usuario', UsuarioSchema);
