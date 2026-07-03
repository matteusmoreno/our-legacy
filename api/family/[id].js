import mongoose from 'mongoose';
import { connectDB } from '../middleware/dbConnect.js';
import { validateMemberData, sanitizeMemberData } from '../middleware/validation.js';
import { handleApiError, ApiError, validateHttpMethod } from '../middleware/errorHandler.js';

// Schema do Membro (duplicado para não ter dependência circular)
const MemberSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  gender: String,
  birthDate: String,
  deathDate: String,
  photoUrl: String,
  photoPublicId: String,
  parents: [String],
  spouses: [String],
  siblings: [String],
  position: { type: Object, default: { x: 0, y: 0 } }
}, { timestamps: true });

const Member = mongoose.models.Member || mongoose.model('Member', MemberSchema);

export default async function handler(req, res) {
  // Validar método HTTP
  if (!validateHttpMethod(req, ['PUT', 'DELETE', 'GET'])) {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID do membro é obrigatório'
      });
    }

    await connectDB();

    if (req.method === 'GET') {
      // GET /api/family/[id] - Retorna um membro específico
      const member = await Member.findOne({ id });
      
      if (!member) {
        return res.status(404).json({
          success: false,
          error: 'Membro não encontrado'
        });
      }

      return res.status(200).json({
        success: true,
        data: member
      });

    } else if (req.method === 'PUT') {
      // PUT /api/family/[id] - Atualiza um membro
      const { isValid, errors } = validateMemberData(req.body);
      
      if (!isValid) {
        return res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          details: errors
        });
      }

      const sanitized = sanitizeMemberData(req.body);
      const updated = await Member.findOneAndUpdate(
        { id },
        sanitized,
        { new: true, runValidators: true }
      );

      if (!updated) {
        return res.status(404).json({
          success: false,
          error: 'Membro não encontrado'
        });
      }

      return res.status(200).json({
        success: true,
        data: updated,
        message: 'Membro atualizado com sucesso'
      });

    } else if (req.method === 'DELETE') {
      // DELETE /api/family/[id] - Deleta um membro e remove referências
      const member = await Member.findOne({ id });
      
      if (!member) {
        return res.status(404).json({
          success: false,
          error: 'Membro não encontrado'
        });
      }

      // Remove referências em outros membros
      await Member.updateMany(
        {},
        { 
          $pull: { 
            parents: id, 
            spouses: id, 
            siblings: id 
          } 
        }
      );

      // Deleta o membro
      await Member.findOneAndDelete({ id });

      return res.status(200).json({
        success: true,
        message: 'Membro deletado com sucesso'
      });
    }

  } catch (error) {
    return handleApiError(error, res);
  }
}