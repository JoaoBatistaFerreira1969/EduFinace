const admin = require('firebase-admin');
const { quizData, achievements } = require('./data/initialData');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function seedDatabase() {
  try {
    console.log('🌱 Populando banco de dados com dados iniciais...');

    // Add quiz modules
    console.log('📚 Adicionando módulos de quiz...');
    for (const [moduleId, module] of Object.entries(quizData)) {
      await db.collection('quiz').doc(moduleId).set(module);
      console.log(`✅ Módulo ${module.title} adicionado`);
    }

    // Add default achievements
    console.log('🏆 Adicionando conquistas...');
    for (const [achievementId, achievement] of Object.entries(achievements)) {
      await db.collection('achievements').doc(achievementId).set(achievement);
      console.log(`✅ Conquista ${achievement.title} adicionada`);
    }

    // Add default user categories
    console.log('📂 Adicionando categorias padrão...');
    const defaultCategories = [
      { name: 'Alimentação', type: 'expense', color: '#FF6B6B' },
      { name: 'Transporte', type: 'expense', color: '#4ECDC4' },
      { name: 'Moradia', type: 'expense', color: '#45B7D1' },
      { name: 'Saúde', type: 'expense', color: '#96CEB4' },
      { name: 'Educação', type: 'expense', color: '#FFEAA7' },
      { name: 'Lazer', type: 'expense', color: '#DDA0DD' },
      { name: 'Salário', type: 'income', color: '#98D8C8' },
      { name: 'Investimentos', type: 'income', color: '#F7DC6F' }
    ];

    for (const category of defaultCategories) {
      await db.collection('categories').doc(category.name).set(category);
      console.log(`✅ Categoria ${category.name} adicionada`);
    }

    console.log('🎉 Banco de dados populado com sucesso!');
    console.log('\n📋 Resumo:');
    console.log(`- ${Object.keys(quizData).length} módulos de quiz`);
    console.log(`- ${Object.keys(achievements).length} conquistas`);
    console.log(`- ${defaultCategories.length} categorias`);
    
  } catch (error) {
    console.error('❌ Erro ao popular banco de dados:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

seedDatabase();