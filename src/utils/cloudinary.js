// src/utils/cloudinary.js

const CLOUD_NAME = 'di5cbe8ni';
const API_KEY = '735658489191162';
const API_SECRET = 'GQEvr_ZhAjrhCfrMCP9HUo5WP2M';
const FOLDER_NAME = 'our-legacy-photos'; // Pasta dedicada para organizar os arquivos

// Função utilitária para criar a assinatura SHA-1 exigida pelo Cloudinary
async function sha1(str) {
  const buffer = new TextEncoder().encode(str);
  const hash = await crypto.subtle.digest('SHA-1', buffer);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export const uploadImage = async (file) => {
  const timestamp = Math.round((new Date()).getTime() / 1000);
  
  // A assinatura requer os parâmetros em ordem alfabética
  const signatureString = `folder=${FOLDER_NAME}&timestamp=${timestamp}${API_SECRET}`;
  const signature = await sha1(signatureString);

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', API_KEY);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);
  formData.append('folder', FOLDER_NAME);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData
  });
  
  if (!res.ok) throw new Error('Falha ao enviar imagem para o Cloudinary');
  const data = await res.json();
  
  return {
    url: data.secure_url,
    publicId: data.public_id // Necessário guardar para poder deletar depois
  };
};

export const deleteImage = async (publicId) => {
  if (!publicId) return;
  const timestamp = Math.round((new Date()).getTime() / 1000);
  
  const signatureString = `public_id=${publicId}&timestamp=${timestamp}${API_SECRET}`;
  const signature = await sha1(signatureString);

  const formData = new FormData();
  formData.append('public_id', publicId);
  formData.append('api_key', API_KEY);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/destroy`, {
    method: 'POST',
    body: formData
  });
  
  return await res.json();
};