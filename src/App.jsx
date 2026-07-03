import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Home, Trees, Users } from 'lucide-react'; 

import HomePage from './pages/HomePage';
import TreePage from './pages/TreePage';

const DashboardLayout = ({ children }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="w-64 bg-surface border-r border-zinc-800 flex flex-col p-4">
        <div className="flex items-center gap-3 mb-10 px-2">
          <Trees className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-zinc-100">Our Legacy</h1>
        </div>
        
        <nav className="flex flex-col gap-2">
          <Link to="/" className="flex items-center gap-3 px-3 py-2 rounded-md text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
            <Home className="w-5 h-5" />
            <span>Início</span>
          </Link>
          <Link to="/arvore" className="flex items-center gap-3 px-3 py-2 rounded-md text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
            <Users className="w-5 h-5" />
            <span>Árvore Genealógica</span>
          </Link>
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-8 relative">
        {children}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <DashboardLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/arvore" element={<TreePage />} />
        </Routes>
      </DashboardLayout>
    </BrowserRouter>
  );
}