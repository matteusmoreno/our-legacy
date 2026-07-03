# 🌳 Our Legacy - Árvore Genealógica Digital

Uma aplicação web moderna para visualizar, organizar e compartilhar sua árvore genealógica de forma interativa e intuitiva.

## ✨ Features

- 📊 **Visualização Interativa** - Árvore genealógica com React Flow e Dagre layout automático
- 👥 **Gerenciamento de Membros** - Criar, editar e deletar pessoas na família
- 🔗 **Relacionamentos** - Definir pais, cônjuges e irmãos
- 📸 **Fotos** - Upload de imagens com Cloudinary
- 💾 **Persistência** - Dados salvos em MongoDB
- 🚀 **Deploy Vercel** - Serverless pronto para produção
- 🎨 **Design Dark** - Interface moderna com Tailwind CSS

## 🛠️ Tech Stack

**Frontend:**
- React 19
- Vite (build tool)
- Tailwind CSS (styling)
- React Router v7
- React Flow (graph visualization)
- Dagre (layout algorithm)
- Lucide Icons

**Backend:**
- Vercel Functions (serverless API)
- Mongoose (MongoDB ODM)
- Cloudinary (image CDN)

**Database & Storage:**
- MongoDB Atlas (cloud database)
- Cloudinary (image storage)

**DevOps:**
- GitHub (version control)
- Vercel (hosting + serverless)
- GitHub Actions (CI/CD)

---

## 🚀 Quick Start

### Pré-requisitos
- Node.js 18+ e npm
- Conta MongoDB Atlas
- Conta Cloudinary
- Conta Vercel (para deploy)

### 1. Clone e configure

```bash
git clone git@github.com:seu-user/our-legacy.git
cd our-legacy
npm install
```

### 2. Configure variáveis de ambiente

```bash
cp .env.example .env.local
# Editar .env.local com suas credenciais
```

### 3. Desenvolva localmente

```bash
npm run dev
```

Acesse: `http://localhost:5173`

### 4. Deploy

```bash
git add .
git commit -m "deploy: preparado para produção"
git push origin main
```

O Vercel detecta e faz deploy automaticamente.

---

## 📖 Documentação

- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Visão geral da arquitetura, segurança e endpoints
- **[.env.example](.env.example)** - Template de variáveis de ambiente
- **[vercel.json](vercel.json)** - Configuração Vercel
- **[.github/workflows](.github/workflows)** - CI/CD pipeline

---

## 🔐 Segurança

✅ Credenciais protegidas em variáveis de ambiente
✅ API_SECRET do Cloudinary no backend (não exposto)
✅ Validação de dados em todas as APIs
✅ Tratamento de erros centralizado
✅ MongoDB com autenticação

---

## 📦 Scripts Disponíveis

```bash
npm run dev       # Iniciar dev server
npm run build     # Build para produção
npm run preview   # Preview da build
npm run lint      # Verificar código
```

---

## 🌐 Endpoints da API

Documentação completa em [ARCHITECTURE.md](ARCHITECTURE.md#-endpoints-da-api)

```
GET    /api/family           # Listar todos os membros
POST   /api/family           # Criar novo membro
GET    /api/family/:id       # Detalhes de um membro
PUT    /api/family/:id       # Atualizar membro
DELETE /api/family/:id       # Deletar membro

POST   /api/upload           # Upload de imagem
DELETE /api/upload           # Deletar imagem
```

---

## 🎯 Roadmap

- [ ] Autenticação com JWT
- [ ] Multi-usuário com permissões
- [ ] Backup automático
- [ ] Histórico de alterações
- [ ] Testes automatizados
- [ ] Compressão de imagens
- [ ] Rate limiting
- [ ] Search/filtro avançado

---

## 🤝 Contribuindo

1. Faça um fork
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

---

## 📝 Licença

MIT © 2026

---

## 📧 Suporte

Dúvidas? Abra uma issue no GitHub ou entre em contato.

**Links Úteis:**
- [MongoDB Atlas](https://cloud.mongodb.com)
- [Cloudinary](https://cloudinary.com)
- [Vercel](https://vercel.com)
- [React Flow](https://reactflow.dev)
- [Tailwind CSS](https://tailwindcss.com)
