import React, { useState, useMemo } from 'react';
import { X, Edit2, Trash2, Save, User, ArrowLeft, Unlink } from 'lucide-react';
import { updateFamilyMember, deleteFamilyMember, removeRelationship } from '../utils/storage';

export default function MemberDetailsPanel({ memberId, familyData, onClose, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const member = familyData.find(m => m.id === memberId);
  const [formData, setFormData] = useState(member || {});

  const relationships = useMemo(() => {
    if (!member) return {};
    const parents = familyData.filter(m => member.parents?.includes(m.id));
    const children = familyData.filter(m => m.parents?.includes(member.id));
    const spouses = familyData.filter(m => member.spouses?.includes(m.id));
    const siblings = familyData.filter(m => member.siblings?.includes(m.id));
    const grandparents = familyData.filter(m => parents.some(parent => parent.parents?.includes(m.id)));
    const grandchildren = familyData.filter(m => children.some(child => m.parents?.includes(child.id)));

    return { parents, children, siblings, grandparents, grandchildren, spouses };
  }, [member, familyData]);

  if (!member) return null;

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = (e) => {
    e.preventDefault();
    updateFamilyMember(member.id, formData);
    setIsEditing(false);
    onUpdate(); 
  };

  const handleDelete = () => {
    if (window.confirm(`Excluir ${member.name} permanentemente?`)) {
      deleteFamilyMember(member.id);
      onClose();
      onUpdate();
    }
  };

  // Função para desconectar as pessoas sem excluir
  const handleUnlink = (relativeId) => {
    if (window.confirm("Remover o vínculo de parentesco entre estas duas pessoas?")) {
      removeRelationship(member.id, relativeId);
      onUpdate(); // Recarrega o painel e o gráfico
    }
  };

  // Sub-componente de lista agora tem o botão de remover vínculo
  const RelativeList = ({ title, relatives, canUnlink = false }) => {
    if (!relatives || relatives.length === 0) return null;
    return (
      <div className="mb-4">
        <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">{title}</h4>
        <div className="flex flex-col gap-2">
          {relatives.map(rel => (
            <div key={rel.id} className="flex items-center justify-between bg-[#09090b] p-2 rounded-lg border border-zinc-800 group">
              <div className="flex items-center gap-3 overflow-hidden">
                <img src={rel.photoUrl} alt={rel.name} className="w-8 h-8 rounded-full border border-zinc-700 object-cover shrink-0" />
                <span className="text-sm text-zinc-200 truncate">{rel.name}</span>
              </div>
              
              {/* Mostra o botão de remover vínculo se permitido (apenas para ligações diretas) */}
              {canUnlink && (
                <button 
                  onClick={() => handleUnlink(rel.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded-md transition-all"
                  title="Remover parentesco"
                >
                  <Unlink className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40 transition-opacity" onClick={onClose} />
      <div className="fixed top-0 right-0 w-full max-w-md h-full bg-surface border-l border-zinc-800 shadow-2xl z-50 flex flex-col transform transition-transform overflow-hidden">
        
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-surface">
          <div className="flex items-center gap-3">
            {isEditing ? (
              <button onClick={() => setIsEditing(false)} className="text-zinc-400 hover:text-white transition-colors"><ArrowLeft className="w-5 h-5" /></button>
            ) : (<User className="w-5 h-5 text-primary" />)}
            <h3 className="font-bold text-lg text-zinc-100">{isEditing ? 'Editar Parente' : 'Detalhes'}</h3>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!isEditing ? (
            <div className="flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col items-center mb-8">
                <img src={member.photoUrl} alt={member.name} className="w-32 h-32 rounded-full object-cover border-4 border-zinc-800 shadow-lg mb-4" />
                <h2 className="text-2xl font-bold text-center text-zinc-100">{member.name}</h2>
                <div className="flex gap-4 mt-2 text-sm text-zinc-400">
                  {member.birthDate && <span>* {new Date(member.birthDate).toLocaleDateString('pt-BR')}</span>}
                  {member.deathDate && <span>† {new Date(member.deathDate).toLocaleDateString('pt-BR')}</span>}
                </div>
              </div>

              <div className="flex gap-3 mb-8">
                <button onClick={() => setIsEditing(true)} className="flex-1 flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white py-2 rounded-md transition-colors text-sm font-medium"><Edit2 className="w-4 h-4" /> Editar</button>
                <button onClick={handleDelete} className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 py-2 rounded-md transition-colors text-sm font-medium border border-red-500/20"><Trash2 className="w-4 h-4" /> Excluir Pessoal</button>
              </div>

              <div className="flex flex-col gap-2">
                {/* Repare no canUnlink=true nas ligações que o usuário fez manualmente */}
                <RelativeList title="Companheiros(as)" relatives={relationships.spouses} canUnlink={true} />
                <RelativeList title="Avós" relatives={relationships.grandparents} canUnlink={false} />
                <RelativeList title="Pais" relatives={relationships.parents} canUnlink={true} />
                <RelativeList title="Irmãos" relatives={relationships.siblings} canUnlink={true} />
                <RelativeList title="Filhos" relatives={relationships.children} canUnlink={true} />
                <RelativeList title="Netos" relatives={relationships.grandchildren} canUnlink={false} />
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="flex flex-col gap-5 animate-in fade-in slide-in-from-left-4 duration-300">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-300">Nome Completo</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className="bg-[#09090b] border border-zinc-700 text-zinc-100 rounded-md px-4 py-2 focus:outline-none focus:border-primary transition-colors" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-300">Gênero</label>
                <select name="gender" value={formData.gender || 'other'} onChange={handleChange} className="bg-[#09090b] border border-zinc-700 text-zinc-100 rounded-md px-4 py-2 focus:outline-none focus:border-primary transition-colors h-[42px]">
                  <option value="male">Masculino</option>
                  <option value="female">Feminino</option>
                  <option value="other">Outro / Não Informar</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-zinc-300">Nascimento</label>
                  <input type="date" name="birthDate" value={formData.birthDate || ''} onChange={handleChange} className="bg-[#09090b] border border-zinc-700 text-zinc-100 rounded-md px-4 py-2 focus:outline-none focus:border-primary transition-colors [color-scheme:dark]" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-zinc-300">Falecimento</label>
                  <input type="date" name="deathDate" value={formData.deathDate || ''} onChange={handleChange} className="bg-[#09090b] border border-zinc-700 text-zinc-100 rounded-md px-4 py-2 focus:outline-none focus:border-primary transition-colors [color-scheme:dark]" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-300">URL da Foto</label>
                <input type="text" name="photoUrl" value={formData.photoUrl || ''} onChange={handleChange} className="bg-[#09090b] border border-zinc-700 text-zinc-100 rounded-md px-4 py-2 focus:outline-none focus:border-primary transition-colors" />
              </div>
              <button type="submit" className="mt-4 flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white w-full py-3 rounded-md font-medium transition-colors shadow-lg">
                <Save className="w-5 h-5" /> Salvar Alterações
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}