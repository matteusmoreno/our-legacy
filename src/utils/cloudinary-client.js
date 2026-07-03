// src/utils/cloudinary-client.js
// Versão segura do cliente Cloudinary - faz upload via backend API

export const uploadImage = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Erro ao fazer upload da imagem');
    }

    const data = await response.json();
    return {
      url: data.data.url,
      publicId: data.data.publicId,
    };
  } catch (error) {
    console.error('Erro ao fazer upload:', error);
    throw error;
  }
};

export const deleteImage = async (publicId) => {
  if (!publicId) return;

  try {
    const response = await fetch('/api/upload', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ publicId }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.warn('Erro ao deletar imagem:', error.error);
      // Não lança erro para não interromper fluxo do usuário
      return;
    }

    return await response.json();
  } catch (error) {
    console.error('Erro ao deletar imagem:', error);
    // Não lança erro
  }
};
