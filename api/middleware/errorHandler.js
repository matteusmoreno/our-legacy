// Middleware de tratamento de erros centralizado

export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function handleApiError(error, res) {
  console.error('API Error:', error);

  // Erros customizados da aplicação
  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      success: false,
      error: error.message,
    });
  }

  // Erros do Mongoose
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Dados inválidos',
      details: Object.values(error.errors).map(e => e.message),
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: 'ID inválido',
    });
  }

  // Erro genérico
  return res.status(500).json({
    success: false,
    error: 'Erro interno do servidor',
  });
}

export function validateHttpMethod(req, allowedMethods) {
  if (!allowedMethods.includes(req.method)) {
    return false;
  }
  return true;
}
