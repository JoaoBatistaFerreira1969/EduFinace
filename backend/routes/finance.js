const express = require('express');
const { db } = require('../server');

const router = express.Router();

// Get user financial dashboard
router.get('/dashboard/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const userDoc = await db.collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userDoc.data();
    const financeDoc = await db.collection('finance').doc(userId).get();
    
    const financeData = financeDoc.exists ? financeDoc.data() : {
      transactions: [],
      categories: [],
      budgets: {},
      goals: []
    };

    // Calculate totals
    const totalIncome = financeData.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = financeData.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const netWorth = totalIncome - totalExpenses;

    // Calculate category totals
    const categoryTotals = {};
    financeData.categories.forEach(category => {
      categoryTotals[category.name] = financeData.transactions
        .filter(t => t.category === category.name && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    });

    res.json({
      overview: {
        totalIncome,
        totalExpenses,
        netWorth,
        transactionCount: financeData.transactions.length
      },
      categories: categoryTotals,
      recentTransactions: financeData.transactions.slice(0, 10),
      goals: financeData.goals || []
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add transaction
router.post('/transaction/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { type, amount, description, category, date } = req.body;

    const transaction = {
      id: Date.now().toString(),
      type,
      amount: parseFloat(amount),
      description,
      category,
      date: date ? new Date(date) : new Date(),
      createdAt: new Date()
    };

    // Get or create finance document
    const financeDoc = await db.collection('finance').doc(userId).get();
    const financeData = financeDoc.exists ? financeDoc.data() : {
      transactions: [],
      categories: getDefaultCategories(),
      budgets: {},
      goals: []
    };

    financeData.transactions.unshift(transaction);

    // Update categories if new
    if (!financeData.categories.find(c => c.name === category)) {
      financeData.categories.push({
        name: category,
        type,
        color: getCategoryColor(category, type)
      });
    }

    await financeDoc.ref.set(financeData);
    res.json({ message: 'Transaction added successfully', transaction });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Set budget
router.post('/budget/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { category, amount, period } = req.body;

    const financeDoc = await db.collection('finance').doc(userId).get();
    if (!financeDoc.exists) {
      return res.status(404).json({ error: 'Finance data not found' });
    }

    const financeData = financeDoc.data();
    financeData.budgets = financeData.budgets || {};
    
    financeData.budgets[category] = {
      amount: parseFloat(amount),
      period: period || 'monthly',
      createdAt: new Date()
    };

    await financeDoc.ref.update(financeData);
    res.json({ message: 'Budget set successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add financial goal
router.post('/goal/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { title, targetAmount, currentAmount, deadline, category } = req.body;

    const goal = {
      id: Date.now().toString(),
      title,
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount || 0),
      deadline: new Date(deadline),
      category,
      createdAt: new Date(),
      completed: false
    };

    const financeDoc = await db.collection('finance').doc(userId).get();
    const financeData = financeDoc.exists ? financeDoc.data() : {
      transactions: [],
      categories: [],
      budgets: {},
      goals: []
    };

    financeData.goals.push(goal);
    await financeDoc.ref.set(financeData);
    res.json({ message: 'Goal added successfully', goal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get investment portfolio
router.get('/portfolio/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const portfolioDoc = await db.collection('investments').doc(userId).get();
    
    const portfolioData = portfolioDoc.exists ? portfolioDoc.data() : {
      holdings: [],
      totalValue: 0,
      performance: []
    };

    res.json(portfolioData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add investment
router.post('/investment/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { symbol, name, quantity, purchasePrice, purchaseDate, type } = req.body;

    const investment = {
      id: Date.now().toString(),
      symbol,
      name,
      quantity: parseFloat(quantity),
      purchasePrice: parseFloat(purchasePrice),
      purchaseDate: new Date(purchaseDate),
      type,
      currentPrice: purchasePrice, // In real app, fetch from API
      totalValue: parseFloat(quantity) * parseFloat(purchasePrice),
      createdAt: new Date()
    };

    const portfolioDoc = await db.collection('investments').doc(userId).get();
    const portfolioData = portfolioDoc.exists ? portfolioDoc.data() : {
      holdings: [],
      totalValue: 0,
      performance: []
    };

    portfolioData.holdings.push(investment);
    portfolioData.totalValue = portfolioData.holdings.reduce((sum, h) => sum + h.totalValue, 0);

    await portfolioDoc.ref.set(portfolioData);
    res.json({ message: 'Investment added successfully', investment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper functions
function getDefaultCategories() {
  return [
    { name: 'Alimentação', type: 'expense', color: '#FF6B6B' },
    { name: 'Transporte', type: 'expense', color: '#4ECDC4' },
    { name: 'Moradia', type: 'expense', color: '#45B7D1' },
    { name: 'Saúde', type: 'expense', color: '#96CEB4' },
    { name: 'Educação', type: 'expense', color: '#FFEAA7' },
    { name: 'Lazer', type: 'expense', color: '#DDA0DD' },
    { name: 'Salário', type: 'income', color: '#98D8C8' },
    { name: 'Investimentos', type: 'income', color: '#F7DC6F' }
  ];
}

function getCategoryColor(category, type) {
  const colors = {
    expense: {
      'Alimentação': '#FF6B6B',
      'Transporte': '#4ECDC4',
      'Moradia': '#45B7D1',
      'Saúde': '#96CEB4',
      'Educação': '#FFEAA7',
      'Lazer': '#DDA0DD'
    },
    income: {
      'Salário': '#98D8C8',
      'Investimentos': '#F7DC6F',
      'Freelancer': '#FFB6C1'
    }
  };
  return colors[type]?.[category] || '#CCCCCC';
}

module.exports = router;