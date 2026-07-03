import { handleApiError, validateHttpMethod } from './middleware/errorHandler.js';

const { v2: cloudinary } = await import('cloudinary');

// Configurar Cloudinary com variáveis de ambiente
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default async function handler(req, res) {
  // Validar método HTTP
  if (!validateHttpMethod(req, ['POST', 'DELETE'])) {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  // Validar credenciais do Cloudinary
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
    console.error('Credenciais Cloudinary não configuradas');
    return res.status(500).json({
      success: false,
      error: 'Serviço de upload não configurado'
    });
  }

  try {
    if (req.method === 'POST') {
      // POST /api/upload - Upload de arquivo
      // Requer multipart/form-data com 'file' field
      
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'Arquivo não fornecido'
        });
      }

      // Validar tipo de arquivo
      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (!allowedMimes.includes(req.file.mimetype)) {
        return res.status(400).json({
          success: false,
          error: 'Tipo de arquivo inválido. Apenas JPEG, PNG, WebP e GIF são permitidos'
        });
      }

      // Validar tamanho (máx 5MB)
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          error: 'Arquivo muito grande. Máximo 5MB'
        });
      }

      // Upload para Cloudinary
      const result = await cloudinary.uploader.upload_stream(
        {
          resource_type: 'auto',
          folder: process.env.CLOUDINARY_FOLDER || 'our-legacy-photos',
          eager: { transformation: [{ width: 400, crop: 'fill' }] }
        },
        (error, result) => {
          if (error) {
            throw new Error(`Erro no upload: ${error.message}`);
          }
          return result;
        }
      ).end(req.file.buffer);

      return res.status(200).json({
        success: true,
        data: {
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        }
      });

    } else if (req.method === 'DELETE') {
      // DELETE /api/upload - Delete de arquivo
      const { publicId } = req.body;

      if (!publicId) {
        return res.status(400).json({
          success: false,
          error: 'publicId é obrigatório'
        });
      }

      const result = await cloudinary.uploader.destroy(publicId);

      if (result.result === 'not found') {
        return res.status(404).json({
          success: false,
          error: 'Imagem não encontrada no Cloudinary'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Imagem deletada com sucesso'
      });
    }

  } catch (error) {
    return handleApiError(error, res);
  }
}
