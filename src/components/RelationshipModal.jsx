import React from 'react';
import { X, Link2 } from 'lucide-react';

export default function RelationshipModal({ sourceNode, targetNode, onSave, onClose }) {
  if (!sourceNode || !targetNode) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50 transition-opacity backdrop-blur-sm" />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-surface border border-zinc-700 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
          
          <div className="flex items-center justify-between p-4 border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primary" />
              <h3 className="font-bold text-zinc-100">Definir Parentesco</h3>
            </div>
            <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6">
            <p className="text-zinc-300 text-center mb-6">
              O que <strong className="text-white">{targetNode.data.name}</strong> é de <strong className="text-white">{sourceNode.data.name}</strong>?
            </p>

            <div className="flex flex-col gap-3">
              <button onClick={() => onSave('parent')} className="w-full py-3 bg-[#09090b] hover:bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-100 font-medium transition-colors">
                Pai / Mãe
              </button>
              <button onClick={() => onSave('child')} className="w-full py-3 bg-[#09090b] hover:bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-100 font-medium transition-colors">
                Filho(a)
              </button>
              <button onClick={() => onSave('spouse')} className="w-full py-3 bg-[#09090b] hover:bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-100 font-medium transition-colors">
                Cônjuge / Companheiro(a)
              </button>
              <button onClick={() => onSave('sibling')} className="w-full py-3 bg-[#09090b] hover:bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-100 font-medium transition-colors">
                Irmão / Irmã
              </button>
            </div>
            
            <p className="text-xs text-center text-zinc-500 mt-6">
              Avós e Netos são detectados automaticamente pela árvore através da ligação entre pais e filhos.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}