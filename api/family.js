import mongoose from 'mongoose';
import { connectDB } from './middleware/dbConnect.js';
import { validateMemberData, sanitizeMemberData } from './middleware/validation.js';
import { handleApiError, ApiError, validateHttpMethod } from './middleware/errorHandler.js';

// Schema do Membro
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
  if (!validateHttpMethod(req, ['GET', 'POST'])) {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    await connectDB();

    if (req.method === 'GET') {
      // GET /api/family - Retorna todos os membros
      const members = await Member.find().sort({ name: 1 });
      return res.status(200).json({ 
        success: true,
        data: members,
        count: members.length 
      });

    } else if (req.method === 'POST') {
      // POST /api/family - Cria novo membro
      const { isValid, errors } = validateMemberData(req.body);
      
      if (!isValid) {
        return res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          details: errors
        });
      }

      const sanitized = sanitizeMemberData(req.body);
      
      // Verificar se já existe
      const existing = await Member.findOne({ id: sanitized.id });
      if (existing) {
        return res.status(409).json({
          success: false,
          error: 'Membro com este ID já existe'
        });
      }

      const newMember = await Member.create(sanitized);
      return res.status(201).json({
        success: true,
        data: newMember,
        message: 'Membro criado com sucesso'
      });
    }

  } catch (error) {
    return handleApiError(error, res);
  }
}