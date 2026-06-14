// Initial quiz data
const quizData = {
  module1: {
    id: 'module1',
    title: 'Fundamentos de Educação Financeira',
    description: 'Aprenda os conceitos básicos de educação financeira pessoal',
    difficulty: 'beginner',
    questions: [
      {
        id: 'q1',
        question: 'O que é patrimônio líquido?',
        options: [
          'O valor total dos seus bens',
          'O valor total dos seus bens menos suas dívidas',
          'O valor total das suas dívidas',
          'O valor total do seu salário'
        ],
        correctAnswer: 1,
        explanation: 'Patrimônio líquido é o valor total dos seus bens menos suas dívidas.',
        difficulty: 'easy'
      },
      {
        id: 'q2',
        question: 'Qual é a principal finalidade de uma reserva de emergência?',
        options: [
          'Realizar sonhos e desejos',
          'Cobrir despesas imprevistas',
          'Investir na bolsa de valores',
          'Comprar um carro novo'
        ],
        correctAnswer: 1,
        explanation: 'Uma reserva de emergência serve para cobrir despesas imprevistas.',
        difficulty: 'easy'
      },
      // Add more questions...
    ],
    totalQuestions: 10,
    timeLimitPerQuestion: 180,
    maxAttempts: 10,
    prerequisites: [],
    estimatedTime: '30 minutos'
  },
  module2: {
    id: 'module2',
    title: 'Gestão de Orçamento Pessoal',
    description: 'Aprenda a criar e gerenciar seu orçamento pessoal',
    difficulty: 'beginner',
    questions: [
      {
        id: 'q1',
        question: 'Qual método de orçamento é baseado na divisão de 50% para necessidades, 30% para desejos e 20% para poupança?',
        options: [
          'Orçamento Zero',
          'Regra 50/30/20',
          'Método de envelope',
          'Orçamento baseado em objetivos'
        ],
        correctAnswer: 1,
        explanation: 'A Regra 50/30/20 sugere dividir a renda em 50% para necessidades, 30% para desejos e 20% para poupança.',
        difficulty: 'medium'
      },
      // Add more questions...
    ],
    totalQuestions: 20,
    timeLimitPerQuestion: 180,
    maxAttempts: 10,
    prerequisites: ['module1'],
    estimatedTime: '1 hora'
  },
  module3: {
    id: 'module3',
    title: 'Investimentos para Iniciantes',
    description: 'Conheça os principais tipos de investimentos',
    difficulty: 'intermediate',
    questions: [
      {
        id: 'q1',
        question: 'Qual investimento considerado "conservador" geralmente oferece retornos mais baixos?',
        options: [
          'Ações',
          'Fundos imobiliários',
          'Tesouro Selic',
          'Bitcoin'
        ],
        correctAnswer: 2,
        explanation: 'Tesouro Selic é considerado conservador e oferece retornos baixos, mas com segurança.',
        difficulty: 'medium'
      },
      // Add more questions...
    ],
    totalQuestions: 30,
    timeLimitPerQuestion: 180,
    maxAttempts: 10,
    prerequisites: ['module1', 'module2'],
    estimatedTime: '1.5 horas'
  }
};

// User achievements data
const achievements = {
  firstLogin: {
    id: 'first_login',
    title: 'Primeiro Passo',
    description: 'Realize seu primeiro login na plataforma',
    icon: '🎯',
    points: 10
  },
  quizMaster: {
    id: 'quiz_master',
    title: 'Mestre dos Quiz',
    description: 'Complete 10 módulos com sucesso',
    icon: '🏆',
    points: 100
  },
  financialExpert: {
    id: 'financial_expert',
    title: 'Especialista Financeiro',
    description: 'Alcance nível 5 na plataforma',
    icon: '💎',
    points: 200
  }
};

module.exports = { quizData, achievements };