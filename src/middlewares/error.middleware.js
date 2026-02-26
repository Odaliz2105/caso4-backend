const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log para desarrollo
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', err);
  }

  // Error de ID inválido de Mongoose
  if (err.name === 'CastError') {
    error.message = `Recurso no encontrado con id: ${err.value}`;
    return res.status(404).json({ success: false, message: error.message });
  }

  // Error de campo duplicado (unique)
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue)[0];
    const valor = err.keyValue[campo];
    error.message = `Ya existe un registro con ${campo}: '${valor}'.`;
    return res.status(400).json({ success: false, message: error.message });
  }

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    error.message = messages.join('. ');
    return res.status(400).json({ success: false, message: error.message });
  }

  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Token inválido.' });
  }

  if (err.name === 'TokenExpiredError') {
    return res
      .status(401)
      .json({ success: false, message: 'La sesión ha expirado.' });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: error.message || 'Error interno del servidor',
  });
};

module.exports = errorHandler;
