const express = require('express');
const { db } = require('../server');

const router = express.Router();

// Get user quiz progress
router.get('/progress/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const userDoc = await db.collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userDoc.data();
    res.json({
      completedModules: user.profile?.completedModules || [],
      quizAttempts: user.profile?.quizAttempts || [],
      currentLevel: user.level,
      currentXp: user.xp
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start quiz module
router.post('/start/:moduleId/:userId', async (req, res) => {
  try {
    const { moduleId, userId } = req.params;
    
    const quizDoc = await db.collection('quiz').doc(moduleId).get();
    if (!quizDoc.exists) {
      return res.status(404).json({ error: 'Module not found' });
    }

    const quiz = quizDoc.data();
    
    // Check if user can start module
    const userDoc = await db.collection('users').doc(userId).get();
    const user = userDoc.data();
    
    if (!user.profile.completedModules.includes(moduleId)) {
      // Check prerequisites
      if (quiz.prerequisites && !quiz.prerequisites.every(req => user.profile.completedModules.includes(req))) {
        return res.status(400).json({ error: 'Prerequisites not met' });
      }
    }

    // Create quiz session
    const sessionRef = await db.collection('quizSessions').add({
      userId,
      moduleId,
      questions: quiz.questions,
      currentQuestion: 0,
      score: 0,
      attempts: 0,
      maxAttempts: quiz.maxAttempts || 10,
      startTime: new Date(),
      status: 'in_progress'
    });

    res.json({
      sessionId: sessionRef.id,
      totalQuestions: quiz.questions.length,
      timeLimit: quiz.timeLimitPerQuestion || 180, // 3 minutes
      maxAttempts: quiz.maxAttempts || 10
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit answer
router.post('/answer/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { answer, timeSpent, questionIndex } = req.body;

    const sessionDoc = await db.collection('quizSessions').doc(sessionId).get();
    if (!sessionDoc.exists) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const session = sessionDoc.data();
    const userDoc = await db.collection('users').doc(session.userId).get();
    const user = userDoc.data();

    const quizDoc = await db.collection('quiz').doc(session.moduleId).get();
    const quiz = quizDoc.data();
    const currentQuestion = quiz.questions[session.currentQuestion];

    const isCorrect = answer === currentQuestion.correctAnswer;
    const pointsEarned = isCorrect ? calculatePoints(session.moduleId, session.currentQuestion) : 0;

    // Update session
    const updatedSession = {
      ...session,
      currentQuestion: session.currentQuestion + 1,
      score: session.score + pointsEarned,
      attempts: session.attempts + 1,
      answers: session.answers || [],
      lastAnswer: {
        questionIndex: session.currentQuestion,
        answer,
        isCorrect,
        pointsEarned,
        timeSpent,
        timestamp: new Date()
      }
    };

    await sessionDoc.ref.update(updatedSession);

    // Check if quiz is completed
    if (updatedSession.currentQuestion >= quiz.questions.length) {
      const finalScore = (updatedSession.score / calculateTotalPossiblePoints(moduleId)) * 100;
      
      // Update user level and XP
      const newXp = user.xp + updatedSession.score;
      const newLevel = calculateLevel(newXp);
      
      await userDoc.ref.update({
        level: newLevel,
        xp: newXp,
        totalXp: user.totalXp + updatedSession.score,
        'profile.quizAttempts': [
          ...(user.profile?.quizAttempts || []),
          {
            moduleId: session.moduleId,
            score: finalScore,
            xpEarned: updatedSession.score,
            attempts: updatedSession.attempts,
            date: new Date()
          }
        ]
      });

      // Check if module is completed
      const isModuleCompleted = finalScore >= 50; // 50% threshold
      if (isModuleCompleted && !user.profile.completedModules.includes(session.moduleId)) {
        await userDoc.ref.update({
          'profile.completedModules': [...(user.profile?.completedModules || []), session.moduleId]
        });
      }

      res.json({
        quizCompleted: true,
        finalScore,
        newLevel,
        newXp,
        isModuleCompleted
      });
    } else {
      res.json({
        quizCompleted: false,
        currentQuestion: updatedSession.currentQuestion,
        isCorrect,
        pointsEarned,
        remainingQuestions: quiz.questions.length - updatedSession.currentQuestion - 1
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get leaderboard
router.get('/leaderboard/:moduleId', async (req, res) => {
  try {
    const { moduleId } = req.params;
    
    const usersSnapshot = await db.collection('users')
      .where('profile.completedModules', 'array-contains', moduleId)
      .orderBy('totalXp', 'desc')
      .limit(10)
      .get();

    const leaderboard = [];
    usersSnapshot.forEach(doc => {
      const user = doc.data();
      leaderboard.push({
        id: doc.id,
        name: user.name,
        level: user.level,
        totalXp: user.totalXp,
        profilePicture: user.profilePicture || null
      });
    });

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper functions
function calculatePoints(moduleId, questionIndex) {
  // Different modules have different point values
  const modulePoints = {
    'module1': 12.5,
    'module2': 6.25,
    'module3': 4.16,
    'module4': 2.77,
    'module5': 2.27,
    'module6': 2.08,
    'module7': 1.78,
    'simulated': 1.78
  };
  return modulePoints[moduleId] || 1;
}

function calculateTotalPossiblePoints(moduleId) {
  const totalQuestions = {
    'module1': 10,
    'module2': 20,
    'module3': 30,
    'module4': 45,
    'module5': 55,
    'module6': 60,
    'module7': 70,
    'simulated': 70
  };
  return totalQuestions[moduleId] * calculatePoints(moduleId);
}

function calculateLevel(xp) {
  if (xp >= 1000) return 6; // Mestre
  if (xp >= 750) return 5; // Especialista
  if (xp >= 500) return 4; // Praticante
  if (xp >= 250) return 3; // Iniciante
  if (xp >= 125) return 2; // Aprendiz
  return 1; // Novato
}

module.exports = router;