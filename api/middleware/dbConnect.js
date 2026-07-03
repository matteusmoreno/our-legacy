import mongoose from 'mongoose';

// Cache da conexão para reutilização (Vercel cold starts)
let isConnected = false;

export async function connectDB() {
  if (isConnected) {
    console.log('✓ Usando conexão MongoDB existente');
    return mongoose;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI não definida nas variáveis de ambiente');
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    isConnected = true;
    console.log('✓ Conectado ao MongoDB');
    return mongoose;
  } catch (error) {
    console.error('✗ Erro ao conectar ao MongoDB:', error);
    throw error;
  }
}

export async function disconnectDB() {
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
  }
}
