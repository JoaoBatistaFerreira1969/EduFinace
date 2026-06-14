import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiDollarSign, FiBook, FiAward, FiTarget, FiCalendar } from 'react-icons/fi';
import { useQuery } from 'react-query';
import axios from 'axios';

const Dashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  
  const { data: user } = useQuery('user', async () => {
    const response = await axios.get('/api/users/' + localStorage.getItem('userId'));
    return response.data;
  });

  const { data: financeData } = useQuery('financeData', async () => {
    const response = await axios.get('/api/finance/dashboard/' + localStorage.getItem('userId'));
    return response.data;
  });

  const { data: quizProgress } = useQuery('quizProgress', async () => {
    const response = await axios.get('/api/quiz/progress/' + localStorage.getItem('userId'));
    return response.data;
  });

  const cards = [
    {
      title: 'Saldo Total',
      value: `R$ ${financeData?.overview?.netWorth?.toFixed(2) || '0,00'}`,
      icon: FiDollarSign,
      color: '#3b82f6',
      trend: '+5.2%'
    },
    {
      title: 'Receitas',
      value: `R$ ${financeData?.overview?.totalIncome?.toFixed(2) || '0,00'}`,
      icon: FiTrendingUp,
      color: '#10b981',
      trend: '+12.5%'
    },
    {
      title: 'Despesas',
      value: `R$ ${financeData?.overview?.totalExpenses?.toFixed(2) || '0,00'}`,
      icon: FiDollarSign,
      color: '#ef4444',
      trend: '-3.1%'
    },
    {
      title: 'Nível Atual',
      value: `Nível ${user?.level || 1}`,
      icon: FiAward,
      color: '#f59e0b',
      trend: `${user?.xp || 0} XP`
    }
  ];

  const recentTransactions = financeData?.recentTransactions || [];
  const categoryData = financeData?.categories || {};

  return (
    <div>
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>
          Dashboard
        </h1>
        <p style={{ color: '#64748b', fontSize: '16px' }}>
          Bem-vindo de volta, {user?.name}! Aqui está seu resumo financeiro e educacional.
        </p>
      </div>

      {/* Cards Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        {cards.map((card, index) => (
          <div key={index} style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            border: '1px solid #f1f5f9'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: `${card.color}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <card.icon style={{ fontSize: '24px', color: card.color }} />
              </div>
              <div style={{
                fontSize: '14px',
                color: '#10b981',
                fontWeight: '500'
              }}>
                {card.trend}
              </div>
            </div>
            <div style={{ marginBottom: '4px' }}>
              <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
                {card.title}
              </div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b' }}>
                {card.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '30px' }}>
        {/* Recent Transactions */}
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b' }}>
              Transações Recentes
            </h2>
            <button style={{
              fontSize: '14px',
              color: '#3b82f6',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500'
            }}>
              Ver todas
            </button>
          </div>
          
          <div style={{ spaceY: '12px' }}>
            {recentTransactions.slice(0, 5).map((transaction, index) => (
              <div key={index} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: index < recentTransactions.slice(0, 5).length - 1 ? '1px solid #f1f5f9' : 'none'
              }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    backgroundColor: transaction.type === 'income' ? '#10b98120' : '#ef444420',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px'
                  }}>
                    <FiDollarSign style={{ 
                      fontSize: '18px', 
                      color: transaction.type === 'income' ? '#10b981' : '#ef4444' 
                    }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>
                      {transaction.description}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {transaction.category}
                    </div>
                  </div>
                </div>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: transaction.type === 'income' ? '#10b981' : '#ef4444'
                }}>
                  {transaction.type === 'income' ? '+' : '-'}R$ {transaction.amount.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quiz Progress */}
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #f1f5f9' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '20px' }}>
            Progresso de Estudos
          </h2>
          
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '14px', color: '#64748b' }}>
                Módulos Completados
              </span>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                {quizProgress?.completedModules?.length || 0}/8
              </span>
            </div>
            <div style={{
              width: '100%',
              height: '8px',
              backgroundColor: '#e2e8f0',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${((quizProgress?.completedModules?.length || 0) / 8) * 100}%`,
                height: '100%',
                backgroundColor: '#3b82f6',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '14px', color: '#64748b' }}>
                XP Atual
              </span>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                {user?.xp || 0} / 1000
              </span>
            </div>
            <div style={{
              width: '100%',
              height: '8px',
              backgroundColor: '#e2e8f0',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${((user?.xp || 0) / 1000) * 100}%`,
                height: '100%',
                backgroundColor: '#f59e0b',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
            <FiTarget style={{ fontSize: '20px', color: '#3b82f6', marginRight: '8px' }} />
            <div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Próximo Nível</div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                {Math.max(0, (user?.level || 1) * 125 - (user?.xp || 0))} XP restantes
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #f1f5f9' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '20px' }}>
          Despesas por Categoria
        </h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          {Object.entries(categoryData).map(([category, amount], index) => (
            <div key={index} style={{
              display: 'flex',
              alignItems: 'center',
              padding: '16px',
              backgroundColor: '#f8fafc',
              borderRadius: '8px'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                backgroundColor: '#3b82f620',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '12px'
              }}>
                <FiDollarSign style={{ fontSize: '18px', color: '#3b82f6' }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>
                  {category}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  R$ {amount.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;