# 🌿 Clinica Vismari

Sistema completo de gestão de sessões terapêuticas para clínicas com múltiplos terapeutas.

## 🚀 Como rodar

### 1. Pré-requisitos
- Node.js 18+
- MongoDB rodando localmente (ou MongoDB Atlas)

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar variáveis de ambiente
```bash
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

### 4. Popular banco com usuários iniciais
```bash
node seed.js
```
Isso cria:
- **Admin:** `admin@clinica.com` / `admin123`
- **Terapeuta:** `terapeuta@clinica.com` / `terapeuta123`

### 5. Iniciar o servidor
```bash
npm start
# ou em desenvolvimento:
npm run dev
```

Acesse: **http://localhost:3000**

---

## 👥 Perfis de Usuário

### 🔑 Administrador
- Gerenciar terapeutas (criar, editar, ativar/desativar)
- Ver todos os pacientes e sessões
- Relatórios da clínica

### 🩺 Terapeuta
- Gerenciar seus próprios pacientes
- Registrar sessões completas
- Ver histórico e evolução

---

## 📋 Funcionalidades

### Pacientes
- Cadastro completo (dados pessoais, endereço, contato de emergência)
- Histórico médico e medicamentos
- Upload de documentos
- Status: ativo, inativo, alta, encaminhado

### Sessões
- Número sequencial automático
- Conteúdo detalhado da sessão
- Indicadores: humor (início/fim), ansiedade, engajamento
- Técnicas utilizadas e temas abordados
- Tarefas e planejamento
- Observações privadas do terapeuta
- Navegação entre sessões (anterior/próxima)
- Upload de documentos por sessão

### Dashboard
- Estatísticas em tempo real
- Sessões recentes
- Acesso rápido

---

## 🛠 Tecnologias
- **Backend:** Node.js + Express
- **Banco:** MongoDB + Mongoose
- **Auth:** Passport.js (local strategy) + bcryptjs
- **Views:** EJS + express-ejs-layouts
- **Sessão:** express-session + connect-mongo
- **Upload:** Multer

## 📁 Estrutura
```
terapia-app/
├── app.js              # Entrada principal
├── seed.js             # Popular banco inicial
├── config/
│   └── passport.js     # Configuração autenticação
├── middleware/
│   └── auth.js         # Proteção de rotas
├── models/
│   ├── Usuario.js      # Admin e Terapeutas
│   ├── Paciente.js     # Pacientes
│   └── Sessao.js       # Sessões terapêuticas
├── routes/
│   ├── auth.js         # Login, logout, dashboard
│   ├── admin.js        # Gestão de terapeutas
│   ├── pacientes.js    # CRUD pacientes
│   ├── sessoes.js      # CRUD sessões
│   └── terapeuta.js    # Área do terapeuta
├── views/
│   ├── partials/       # Layouts
│   ├── admin/          # Telas do admin
│   ├── paciente/       # Telas de pacientes
│   ├── sessao/         # Telas de sessões
│   └── terapeuta/      # Telas do terapeuta
└── public/
    ├── css/style.css   # Estilos
    └── js/main.js      # JavaScript
```
