import { Handle, Position } from '@xyflow/react';
import { Calendar, Cross } from 'lucide-react';

export default function FamilyNode({ data }) {
  const isDeceased = !!data.deathDate;
  
  let genderBorder = 'border-zinc-600';
  if (data.gender === 'male') genderBorder = 'border-blue-500/70';
  if (data.gender === 'female') genderBorder = 'border-pink-500/70';

  return (
    <div className={`bg-surface border border-zinc-700 hover:border-primary transition-colors cursor-pointer rounded-xl p-4 flex items-start gap-4 min-w-[280px] shadow-lg ${isDeceased ? 'opacity-90' : ''}`}>
      
      {/* Conectores neutros e sutis */}
      <Handle type="target" position={Position.Top} className="!bg-zinc-600 !w-3 !h-3 !border-none transition-transform hover:scale-150" />
      
      <img 
        src={data.photoUrl} 
        alt={data.name} 
        className={`w-16 h-16 rounded-full bg-zinc-800 object-cover border-2 shrink-0 ${genderBorder}`} 
      />
      
      <div className="flex flex-col flex-1 overflow-hidden">
        <h3 className="font-bold text-zinc-100 text-sm truncate w-full" title={data.name}>
          {data.name}
        </h3>
        
        <div className="flex flex-col gap-1 mt-2">
          {data.birthDate && (
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Calendar className="w-3 h-3 text-zinc-500" />
              <span>{new Date(data.birthDate).toLocaleDateString('pt-BR')}</span>
            </div>
          )}
          
          {data.deathDate && (
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Cross className="w-3 h-3 text-zinc-500" />
              <span>{new Date(data.deathDate).toLocaleDateString('pt-BR')}</span>
            </div>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-zinc-600 !w-3 !h-3 !border-none transition-transform hover:scale-150" />
    </div>
  );
}