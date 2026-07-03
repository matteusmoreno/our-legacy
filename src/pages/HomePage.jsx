import React from 'react';

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-3xl font-bold text-zinc-100 mb-2">Bem-vindo ao Our Legacy</h2>
        <p className="text-zinc-400">A história da sua família, documentada e preservada para as próximas gerações.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        {/* Cards de estatísticas simples para dar um ar profissional */}
        <div className="bg-surface p-6 rounded-xl border border-zinc-800">
          <h3 className="text-zinc-400 text-sm font-medium">Total de Membros</h3>
          <p className="text-3xl font-bold text-zinc-100 mt-2">3</p>
        </div>
        <div className="bg-surface p-6 rounded-xl border border-zinc-800">
          <h3 className="text-zinc-400 text-sm font-medium">Gerações</h3>
          <p className="text-3xl font-bold text-zinc-100 mt-2">2</p>
        </div>
        <div className="bg-surface p-6 rounded-xl border border-zinc-800">
          <h3 className="text-zinc-400 text-sm font-medium">Última Atualização</h3>
          <p className="text-3xl font-bold text-zinc-100 mt-2">Hoje</p>
        </div>
      </div>
    </div>
  );
}