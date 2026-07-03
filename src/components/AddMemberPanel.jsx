// src/components/AddMemberPanel.jsx
import React, { useState } from 'react';
import { X, Save, UserPlus, Loader2 } from 'lucide-react';
import { saveFamilyMember } from '../utils/storage';
import { uploadImage } from '../utils/cloudinary-client';

export default function AddMemberPanel({ onClose, onUpdate }) {
  const [isUploading, setIsUploading] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    birthDate: '',
    deathDate: '',
    gender: 'other',
    parents: [],
    spouses: []
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUploading(true);

    try {
      // Validar nome
      if (!formData.name.trim()) {
        alert("Nome é obrigatório");
        setIsUploading(false);
        return;
      }

      let photoUrl = '';
      let photoPublicId = null;

      // Se o usuário selecionou uma foto, faz o upload para o Cloudinary
      if (photoFile) {
        try {
          const uploadData = await uploadImage(photoFile);
          photoUrl = uploadData.url;
          photoPublicId = uploadData.publicId;
        } catch (uploadError) {
          console.error("Erro ao fazer upload da foto:", uploadError);
          alert("Erro ao fazer upload da foto. A pessoa será criada sem foto.");
          photoUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name.replace(/\s+/g, '')}`;
        }
      } else {
        // Fallback para avatar padrão caso não envie foto
        photoUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name.replace(/\s+/g, '')}`;
      }

      const newMember = {
        id: Date.now().toString(),
        ...formData,
        photoUrl,
        photoPublicId, // Salvamos o ID para futura deleção
        siblings: [] // Adicionar campo faltando
      };
      
      try {
        await saveFamilyMember(newMember);
        console.log('✓ Membro criado com sucesso:', newMember);
        onUpdate(); 
        onClose();  
      } catch (saveError) {
        console.error("Erro ao salvar membro no banco:", saveError);
        alert("Erro ao salvar a pessoa. Tente novamente.");
      }
    } catch (error) {
      console.error("Erro geral:", error);
      alert("Houve um erro inesperado. Tente novamente.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40 transition-opacity" onClick={onClose} />
      <div className="fixed top-0 right-0 w-full max-w-md h-full bg-surface border-l border-zinc-800 shadow-2xl z-50 flex flex-col transform transition-transform overflow-hidden animate-in fade-in slide-in-from-right-8 duration-300">
        
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-surface">
          <div className="flex items-center gap-3">
            <UserPlus className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg text-zinc-100">Criar Nova Pessoa</h3>
          </div>
          <button onClick={onClose} disabled={isUploading} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors disabled:opacity-50">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <p className="text-zinc-400 text-sm mb-6">
            Crie a pessoa. Para ligar cônjuges, arraste uma linha entre as bolinhas laterais dos cards (rosa). Para pais/filhos, conecte a parte de baixo com a parte de cima (azul).
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-zinc-300">Nome Completo</label>
              <input 
                type="text" name="name" value={formData.name} onChange={handleChange} required
                className="bg-[#09090b] border border-zinc-700 text-zinc-100 rounded-md px-4 py-2 focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-zinc-300">Gênero</label>
              <select 
                name="gender" value={formData.gender} onChange={handleChange}
                className="bg-[#09090b] border border-zinc-700 text-zinc-100 rounded-md px-4 py-2 focus:outline-none focus:border-primary transition-colors h-[42px]"
              >
                <option value="male">Masculino</option>
                <option value="female">Feminino</option>
                <option value="other">Outro / Não Informar</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-300">Nascimento</label>
                <input 
                  type="date" name="birthDate" value={formData.birthDate} onChange={handleChange}
                  className="bg-[#09090b] border border-zinc-700 text-zinc-100 rounded-md px-4 py-2 focus:outline-none focus:border-primary transition-colors [color-scheme:dark]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-300">Falecimento</label>
                <input 
                  type="date" name="deathDate" value={formData.deathDate} onChange={handleChange}
                  className="bg-[#09090b] border border-zinc-700 text-zinc-100 rounded-md px-4 py-2 focus:outline-none focus:border-primary transition-colors [color-scheme:dark]"
                />
              </div>
            </div>

            {/* Input de Arquivo Customizado */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-zinc-300">Foto</label>
              <div className="flex items-center gap-4">
                {photoPreview && (
                  <img src={photoPreview} alt="Preview" className="w-12 h-12 rounded-full object-cover border border-zinc-700 shrink-0" />
                )}
                <input 
                  type="file" accept="image/*" onChange={handleFileChange}
                  className="block w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-zinc-800 file:text-zinc-300 hover:file:bg-zinc-700 transition-colors cursor-pointer"
                />
              </div>
            </div>

            <button type="submit" disabled={!formData.name || isUploading} className="mt-4 flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-white w-full py-3 rounded-md font-medium transition-colors shadow-lg">
              {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {isUploading ? 'Salvando...' : 'Criar na Árvore'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}