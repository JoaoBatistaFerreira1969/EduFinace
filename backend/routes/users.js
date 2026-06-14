const express = require('express');
const { db } = require('../server');

const router = express.Router();

// Get user profile
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const userDoc = await db.collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userDoc.data();
    res.json({
      id: userDoc.id,
      name: user.name,
      email: user.email,
      level: user.level,
      xp: user.xp,
      totalXp: user.totalXp,
      profile: user.profile || {},
      createdAt: user.createdAt,
      lastLogin: user.lastLogin
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, phone, profilePicture, preferences } = req.body;

    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (profilePicture) updateData.profilePicture = profilePicture;
    if (preferences) updateData.preferences = preferences;

    await userDoc.ref.update(updateData);
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user achievements
router.get('/:userId/achievements', async (req, res) => {
  try {
    const { userId } = req.params;
    const userDoc = await db.collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userDoc.data();
    const achievements = user.profile?.achievements || [];

    res.json(achievements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add achievement to user
router.post('/:userId/achievements', async (req, res) => {
  try {
    const { userId } = req.params;
    const { achievementId, title, description, icon, points } = req.body;

    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userDoc.data();
    const achievement = {
      id: achievementId,
      title,
      description,
      icon,
      points: points || 0,
      unlockedAt: new Date()
    };

    const updatedAchievements = [...(user.profile?.achievements || []), achievement];
    
    // Update user XP
    const newXp = user.xp + (points || 0);
    const newLevel = calculateLevel(newXp);

    await userDoc.ref.update({
      level: newLevel,
      xp: newXp,
      totalXp: user.totalXp + (points || 0),
      'profile.achievements': updatedAchievements
    });

    res.json({ 
      message: 'Achievement unlocked',
      achievement,
      newLevel,
      newXp
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user statistics
router.get('/:userId/statistics', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const userDoc = await db.collection('users').doc(userId).get();
    const quizDoc = await db.collection('quizSessions').where('userId', '==', userId).get();
    const financeDoc = await db.collection('finance').doc(userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userDoc.data();
    const quizSessions = quizDoc.docs.map(doc => doc.data());
    const financeData = financeDoc.exists ? financeDoc.data() : { transactions: [] };

    // Calculate statistics
    const stats = {
      learning: {
        totalQuizzes: quizSessions.length,
        averageScore: calculateAverageScore(quizSessions),
        completedModules: user.profile?.completedModules?.length || 0,
        studyTime: calculateStudyTime(quizSessions)
      },
      financial: {
        totalTransactions: financeData.transactions.length,
        totalIncome: calculateTotalIncome(financeData.transactions),
        totalExpenses: calculateTotalExpenses(financeData.transactions),
        savingsRate: calculateSavingsRate(financeData.transactions)
      },
      engagement: {
        daysActive: calculateDaysActive(user.createdAt, user.lastLogin),
        achievements: user.profile?.achievements?.length || 0,
        levelProgress: calculateLevelProgress(user.xp, user.level)
      }
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user learning progress
router.get('/:userId/progress', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const userDoc = await db.collection('users').doc(userId).get();
    const quizDoc = await db.collection('quiz').get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userDoc.data();
    const quizModules = quizDoc.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    const progress = quizModules.map(module => {
      const isCompleted = user.profile?.completedModules?.includes(module.id) || false;
      const attempts = user.profile?.quizAttempts?.filter(a => a.moduleId === module.id) || [];
      
      return {
        moduleId: module.id,
        title: module.title,
        difficulty: module.difficulty,
        questionsCount: module.questions?.length || 0,
        isCompleted,
        bestScore: Math.max(...attempts.map(a => a.score), 0),
        attemptsCount: attempts.length,
        lastAttempt: attempts.length > 0 ? attempts[attempts.length - 1].date : null
      };
    });

    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper functions
function calculateLevel(xp) {
  if (xp >= 1000) return 6; // Mestre
  if (xp >= 750) return 5; // Especialista
  if (xp >= 500) return 4; // Praticante
  if (xp >= 250) return 3; // Iniciante
  if (xp >= 125) return 2; // Aprendiz
  return 1; // Novato
}

function calculateAverageScore(quizSessions) {
  if (quizSessions.length === 0) return 0;
  
  const completedSessions = quizSessions.filter(s => s.status === 'completed');
  if (completedSessions.length === 0) return 0;
  
  const totalScore = completedSessions.reduce((sum, s) => sum + s.score, 0);
  return Math.round((totalScore / completedSessions.length) * 100) / 100;
}

function calculateStudyTime(quizSessions) {
  return quizSessions.reduce((total, session) => {
    if (session.startTime && session.endTime) {
      const duration = new Date(session.endTime) - new Date(session.startTime);
      return total + duration;
    }
    return total;
  }, 0);
}

function calculateTotalIncome(transactions) {
  return transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

function calculateTotalExpenses(transactions) {
  return transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

function calculateSavingsRate(transactions) {
  const income = calculateTotalIncome(transactions);
  const expenses = calculateTotalExpenses(transactions);
  
  if (income === 0) return 0;
  return Math.round(((income - expenses) / income) * 100 * 100) / 100;
}

function calculateDaysActive(createdAt, lastLogin) {
  const start = new Date(createdAt);
  const end = new Date(lastLogin || new Date());
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function calculateLevelProgress(xp, currentLevel) {
  const levelThresholds = [0, 125, 250, 500, 750, 1000];
  const currentThreshold = levelThresholds[currentLevel - 1] || 0;
  const nextThreshold = levelThresholds[currentLevel] || 1000;
  
  if (currentLevel >= 6) return 100; // Max level
  
  const progressInLevel = xp - currentThreshold;
  const levelRange = nextThreshold - currentThreshold;
  
  return Math.round((progressInLevel / levelRange) * 100 * 100) / 100;
}

module.exports = router;