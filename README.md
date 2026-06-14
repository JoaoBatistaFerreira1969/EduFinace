# Edu Finace - Plataforma de Educação Financeira

Edu Finace é uma plataforma educacional financeira moderna e interativa que combina educação financeira, gamificação, inteligência artificial e gestão financeira pessoal em uma única aplicação mobile-first.

## 🚀 Características Principais

- **Educação Financeira Interativa**: Módulos com quiz progressivo e sistema de repetição espaçada
- **Gamificação completa**: Sistema de níveis, rankings, conquistas e medalhas
- **Gestão Financeira Pessoal**: Controle de receitas, despesas, metas e investimentos
- **Inteligência Artificial**: Assistente financeiro personalizado e recomendações inteligentes
- **Fórum com Mentor**: Interação restrita com especialistas financeiros
- **Design Responsivo**: Interface moderna e otimizada para dispositivos móveis

## 🏗️ Arquitetura

### Backend (Node.js + Express)
- **Framework**: Express.js
- **Banco de Dados**: Firebase Firestore
- **Autenticação**: JWT + Firebase Auth
- **Inteligência Artificial**: OpenAI GPT
- **Segurança**: Rate limiting, criptografia, LGPD compliant

### Frontend (React)
- **Framework**: React 18
- **Gerenciamento de Estado**: React Query
- **Roteamento**: React Router DOM
- **Estilos**: Styled Components
- **UI Components**: Lucide React + estilos customizados

### Mobile
- **Opções**: React Native ou Flutter
- **Compatibilidade**: Android e iOS
- **Performance**: Otimizado para baixo consumo de bateria

## 📦 Instalação

### Pré-requisitos
- Node.js 16+
- npm ou yarn
- Conta OpenAI (para funcionalidades de IA)
- Projeto Firebase (para banco de dados e autenticação)

### Backend

1. Clone o repositório:
```bash
cd backend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
# Edite .env com suas chaves API e configurações
```

4. Inicie o servidor:
```bash
npm run dev
```

### Frontend

1. Entre no diretório do frontend:
```bash
cd frontend
```

2. Instale as dependências:
```bash
npm install
```

3. Inicie a aplicação:
```bash
npm start
```

## 🔧 Configuração

### Firebase
1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
2. Ative Firestore Database
3. Configure autenticação (Email/Password)
4. Copie as configurações para `.env`

### OpenAI
1. Crie uma conta na [OpenAI](https://platform.openai.com/)
2. Gere sua API key
3. Adicione ao `.env` como `OPENAI_API_KEY`

### Variáveis de Ambiente
```env
# JWT Secret
JWT_SECRET=your-super-secret-jwt-key

# Firebase Configuration
FIREBASE_API_KEY=your-firebase-api-key
FIREBASE_AUTH_DOMAIN=your-firebase-auth-domain
FIREBASE_PROJECT_ID=your-firebase-project-id

# OpenAI API Key
OPENAI_API_KEY=your-openai-api-key

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password
```

## 📊 Estrutura de Dados

### Usuários
```javascript
{
  id: string,
  name: string,
  email: string,
  level: number, // 1-6 (Novato a Mestre)
  xp: number,
  totalXp: number,
  profile: {
    completedModules: [],
    quizAttempts: [],
    achievements: []
  }
}
```

### Módulos de Quiz
```javascript
{
  id: string,
  title: string,
  description: string,
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert',
  questions: [
    {
      id: string,
      question: string,
      options: string[],
      correctAnswer: number,
      explanation: string
    }
  ],
  prerequisites: string[],
  maxAttempts: number
}
```

### Dados Financeiros
```javascript
{
  transactions: [
    {
      id: string,
      type: 'income' | 'expense',
      amount: number,
      description: string,
      category: string,
      date: Date
    }
  ],
  budgets: {
    [category]: {
      amount: number,
      period: 'monthly' | 'yearly'
    }
  },
  goals: [
    {
      id: string,
      title: string,
      targetAmount: number,
      currentAmount: number,
      deadline: Date
    }
  ]
}
```

## 🎮 Sistema de Gamificação

### Níveis
- **Nível 1**: Novato (0-124 XP)
- **Nível 2**: Aprendiz (125-249 XP)
- **Nível 3**: Iniciante (250-499 XP)
- **Nível 4**: Praticante (500-749 XP)
- **Nível 5**: Especialista (750-999 XP)
- **Nível 6**: Mestre (1000+ XP)

### Conquistas
- Medalhas por conclusão de módulos
- Pontos por desempenho em quizzes
- Bônus por eficiência (menos tentativas = mais pontos)

### Ranking Global
- Baseado em XP total
- Critérios de desempate: tentativas utilizadas, tempo de resolução
- Atualizado em tempo real

## 🔒 Segurança

- **Autenticação**: JWT tokens com expiração
- **Criptografia**: Senhas hash com bcrypt
- **LGPD**: Dados pessoais protegidos
- **Rate Limiting**: Proteção contra ataques DDoS
- **Input Validation**: Validação de dados em todas as rotas

## 📱 Mobile (Opcional)

Para criar a versão mobile:

### React Native
```bash
npx react-native init EduFinaceMobile
cd EduFinaceMobile
npm install @react-navigation/native @react-navigation/bottom-tabs
```

### Flutter
```bash
flutter create edufinace_mobile
cd edufinace_mobile
flutter pub add flutter_svg
```

## 🧪 Testes

### Backend Tests
```bash
npm test
```

### Frontend Tests
```bash
npm test
```

## 📈 Desempenho

- **Backend**: Cache de respostas, otimização de consultas
- **Frontend**: Lazy loading, memoização, code splitting
- **Mobile**: Otimização de imagens, offline mode

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para o branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 📞 Suporte

Para suporte e dúvidas:
- Email: contato@edufinace.com.br
- WhatsApp: (19) 99999-9999

## 🙏 Reconhecimentos

- [OpenAI](https://openai.com/) pela API de inteligência artificial
- [Firebase](https://firebase.google.com/) pela infraestrutura backend
- [React](https://reactjs.org/) pelo framework frontend
- [Lucide](https://lucide.dev/) pelos ícones

---

**"Conhecimento é a base para boas decisões!"**