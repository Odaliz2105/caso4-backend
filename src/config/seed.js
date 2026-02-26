require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./database');

// Importar modelos
const Usuario = require('../models/Usuario');
const Tecnico = require('../models/Tecnico');
const Cliente = require('../models/Cliente');

const seed = async () => {
  await connectDB();

  try {
    // Limpiar colecciones
    await Usuario.deleteMany();
    await Tecnico.deleteMany();
    await Cliente.deleteMany();

    // Crear usuario administrador
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await Usuario.create({
      nombre: 'Administrador',
      email: 'admin@sistema.com',
      clave: hashedPassword,
      rol: 'admin',
    });

    // Crear técnicos de ejemplo
    await Tecnico.insertMany([
      {
        nombre: 'Carlos Mendoza',
        especialidad: 'Redes y Conectividad',
        email: 'carlos.mendoza@tecnico.com',
        telefono: '0991234567',
        activo: true,
      },
      {
        nombre: 'Laura Torres',
        especialidad: 'Hardware y Mantenimiento',
        email: 'laura.torres@tecnico.com',
        telefono: '0997654321',
        activo: true,
      },
    ]);

    // Crear clientes de ejemplo
    await Cliente.insertMany([
      {
        nombre: 'Empresa ABC S.A.',
        contacto: 'Juan Pérez',
        email: 'juan.perez@empresaabc.com',
        telefono: '022345678',
        direccion: 'Av. Principal 123, Quito',
        activo: true,
      },
      {
        nombre: 'Tech Solutions Cía. Ltda.',
        contacto: 'María García',
        email: 'maria.garcia@techsolutions.com',
        telefono: '022987654',
        direccion: 'Calle Secundaria 456, Quito',
        activo: true,
      },
    ]);

    console.log('✅ Datos de prueba creados exitosamente');
    console.log('📧 Email admin: admin@sistema.com');
    console.log('🔑 Clave admin: admin123');

  } catch (error) {
    console.error('❌ Error en seed:', error.message);
  } finally {
    mongoose.connection.close();
  }
};

seed();
