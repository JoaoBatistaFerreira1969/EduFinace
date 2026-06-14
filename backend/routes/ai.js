const express = require('express');
const OpenAI = require('openai');
const { db } = require('../server');

const router = express.Router();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Get financial advice
router.post('/advice/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { query, context } = req.body;

    // Get user financial data
    const userDoc = await db.collection('users').doc(userId).get();
    const financeDoc = await db.collection('finance').doc(userId).get();
    
    const user = userDoc.data();
    const financeData = financeDoc.exists ? financeDoc.data() : { transactions: [] };

    // Generate personalized advice
    const advice = await generateFinancialAdvice(query, context, user, financeData);
    
    // Save advice interaction
    await db.collection('aiInteractions').add({
      userId,
      query,
      advice,
      timestamp: new Date(),
      type: 'advice'
    });

    res.json({ advice });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Categorize transaction
router.post('/categorize/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { description, amount } = req.body;

    const prompt = `Categorize this financial transaction:
Description: "${description}"
Amount: R$ ${amount}

Return only the category name in Portuguese (e.g., Alimentação, Transporte, Saúde, etc.)`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 50,
      temperature: 0.1
    });

    const category = response.choices[0].message.content.trim();
    
    res.json({ category });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate budget recommendation
router.post('/budget-recommendation/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { income, expenses, goals } = req.body;

    const prompt = `Based on this financial data, generate personalized budget recommendations:
Monthly Income: R$ ${income}
Monthly Expenses: R$ ${expenses}
Financial Goals: ${goals || 'None specified'}

Provide budget allocation percentages for different categories in Portuguese format.`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 300,
      temperature: 0.3
    });

    const budgetPlan = response.choices[0].message.content;
    
    res.json({ budgetPlan });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Investment simulation
router.post('/investment-simulation', async (req, res) => {
  try {
    const { initialAmount, monthlyContribution, interestRate, years } = req.body;

    const simulation = calculateInvestmentSimulation(
      initialAmount,
      monthlyContribution,
      interestRate,
      years
    );

    res.json({ simulation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Financial goal calculator
router.post('/goal-calculator', async (req, res) => {
  try {
    const { targetAmount, currentAmount, monthlyContribution, annualReturn } = req.body;

    const calculation = calculateGoalAchievement(
      targetAmount,
      currentAmount,
      monthlyContribution,
      annualReturn
    );

    res.json({ calculation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get personalized learning path
router.get('/learning-path/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const userDoc = await db.collection('users').doc(userId).get();
    const quizDoc = await db.collection('quiz').get();
    
    const user = userDoc.data();
    const quizModules = quizDoc.docs.map(doc => doc.data());

    // Determine user's knowledge level based on quiz performance
    const userLevel = determineUserLevel(user);
    
    // Recommend modules based on user level and interests
    const recommendedModules = recommendModules(quizModules, userLevel, user.profile);
    
    res.json({
      currentLevel: userLevel,
      recommendedModules,
      learningPath: generateLearningPath(recommendedModules)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Chat with mentor AI
router.post('/mentor-chat/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { message, context } = req.body;

    // Check if message mentions mentor
    if (!message.toLowerCase().includes('@mentor')) {
      return res.json({ 
        response: "Para falar com o Mentor, mencione '@mentor' na sua mensagem.",
        type: 'system'
      });
    }

    const mentorResponse = await generateMentorResponse(message, context);
    
    // Save mentor interaction
    await db.collection('mentorInteractions').add({
      userId,
      userMessage: message,
      mentorResponse,
      timestamp: new Date()
    });

    res.json({ 
      response: mentorResponse,
      type: 'mentor'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper functions
async function generateFinancialAdvice(query, context, user, financeData) {
  const prompt = `
User: ${user.name}
Financial Context: ${context || 'General financial advice'}
Query: ${query}

Based on the user's profile and general financial principles, provide personalized advice in Portuguese.
Keep the response helpful, practical, and encouraging.`;

  const response = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 500,
    temperature: 0.5
  });

  return response.choices[0].message.content;
}

async function generateMentorResponse(message, context) {
  const prompt = `
You are EduFinace AI Mentor, an expert financial advisor helping users with education finance.
User message (with @mentor mention): ${message}
Context: ${context || 'General financial education'}

Provide professional, encouraging, and educational response in Portuguese.
Focus on financial education, investment strategies, and personal finance management.
If you need more information, ask clarifying questions.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4", // Use GPT-4 for better mentor responses
    messages: [{ role: "user", content: prompt }],
    max_tokens: 600,
    temperature: 0.3
  });

  return response.choices[0].message.content;
}

function calculateInvestmentSimulation(initialAmount, monthlyContribution, interestRate, years) {
  const monthlyRate = interestRate / 100 / 12;
  const totalMonths = years * 12;
  
  let futureValue = initialAmount;
  let totalContributions = initialAmount;
  
  for (let month = 1; month <= totalMonths; month++) {
    futureValue = futureValue * (1 + monthlyRate) + monthlyContribution;
    totalContributions += monthlyContribution;
  }
  
  const totalInterest = futureValue - totalContributions;
  
  return {
    futureValue: Math.round(futureValue * 100) / 100,
    totalContributions: Math.round(totalContributions * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalReturn: Math.round((totalInterest / totalContributions) * 100 * 100) / 100
  };
}

function calculateGoalAchievement(targetAmount, currentAmount, monthlyContribution, annualReturn) {
  const monthlyRate = annualReturn / 100 / 12;
  const remainingAmount = targetAmount - currentAmount;
  
  if (monthlyRate === 0) {
    const monthsNeeded = remainingAmount / monthlyContribution;
    return {
      monthsNeeded: Math.ceil(monthsNeeded),
      yearsNeeded: Math.ceil(monthsNeeded / 12),
      monthlyContribution
    };
  }
  
  const monthsNeeded = Math.log(
    (monthlyContribution / monthlyRate + remainingAmount / monthlyContribution) /
    (currentAmount / monthlyContribution + 1)
  ) / Math.log(1 + monthlyRate);
  
  return {
    monthsNeeded: Math.ceil(monthsNeeded),
    yearsNeeded: Math.ceil(monthsNeeded / 12),
    monthlyContribution
  };
}

function determineUserLevel(user) {
  const quizAttempts = user.profile?.quizAttempts || [];
  if (quizAttempts.length === 0) return 'beginner';
  
  const avgScore = quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / quizAttempts.length;
  
  if (avgScore >= 90) return 'expert';
  if (avgScore >= 75) return 'advanced';
  if (avgScore >= 60) return 'intermediate';
  return 'beginner';
}

function recommendModules(quizModules, userLevel, userProfile) {
  const completedModules = userProfile?.completedModules || [];
  
  return quizModules
    .filter(module => !completedModules.includes(module.id))
    .sort((a, b) => {
      // Prioritize modules based on user level
      const levelPriority = { beginner: 1, intermediate: 2, advanced: 3, expert: 4 };
      return (levelPriority[b.difficulty] || 0) - (levelPriority[a.difficulty] || 0);
    })
    .slice(0, 3);
}

function generateLearningPath(recommendedModules) {
  return recommendedModules.map((module, index) => ({
    order: index + 1,
    moduleId: module.id,
    title: module.title,
    difficulty: module.difficulty,
    estimatedTime: module.estimatedTime,
    prerequisites: module.prerequisites || []
  }));
}

module.exports = router;