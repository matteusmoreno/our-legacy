import React, { useState, useEffect } from 'react';
import { getFamilyData } from '../utils/storage';

export default function HomePage() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    generations: 0,
    lastUpdate: 'Carregando...'
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await getFamilyData();
        const members = response.data || (Array.isArray(response) ? response : []);
        
        // Calcula o número de membros
        const totalMembers = members.length;
        
        // Calcula gerações (simples: altura máxima da árvore)
        let generations = 1;
        if (totalMembers > 0) {
          const calculateGenerations = (members) => {
            let maxDepth = 1;
            
            const getDepth = (memberId, visited = new Set()) => {
              if (visited.has(memberId)) return 0;
              visited.add(memberId);
              
              const member = members.find(m => m.id === memberId);
              if (!member || !member.parents || member.parents.length === 0) return 1;
              
              let maxParentDepth = 0;
              member.parents.forEach(parentId => {
                const depth = getDepth(parentId, new Set(visited));
                maxParentDepth = Math.max(maxParentDepth, depth);
              });
              
              return maxParentDepth + 1;
            };
            
            members.forEach(member => {
              const depth = getDepth(member.id);
              maxDepth = Math.max(maxDepth, depth);
            });
            
            return maxDepth;
          };
          
          generations = calculateGenerations(members);
        }
        
        // Formata data de atualização
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const lastUpdate = 'Hoje';
        
        setStats({
          totalMembers,
          generations,
          lastUpdate
        });
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
        setStats({
          totalMembers: 0,
          generations: 0,
          lastUpdate: 'Erro'
        });
      }
    };
    
    loadStats();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-3xl font-bold text-zinc-100 mb-2">Bem-vindo ao Our Legacy</h2>
        <p className="text-zinc-400">A história da sua família, documentada e preservada para as próximas gerações.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <div className="bg-surface p-6 rounded-xl border border-zinc-800">
          <h3 className="text-zinc-400 text-sm font-medium">Total de Membros</h3>
          <p className="text-3xl font-bold text-zinc-100 mt-2">{stats.totalMembers}</p>
        </div>
        <div className="bg-surface p-6 rounded-xl border border-zinc-800">
          <h3 className="text-zinc-400 text-sm font-medium">Gerações</h3>
          <p className="text-3xl font-bold text-zinc-100 mt-2">{stats.generations}</p>
        </div>
        <div className="bg-surface p-6 rounded-xl border border-zinc-800">
          <h3 className="text-zinc-400 text-sm font-medium">Última Atualização</h3>
          <p className="text-3xl font-bold text-zinc-100 mt-2">{stats.lastUpdate}</p>
        </div>
      </div>
    </div>
  );
}