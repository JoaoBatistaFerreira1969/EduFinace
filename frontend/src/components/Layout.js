import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiHome, FiBook, FiDollarSign, FiTrendingUp, FiAward, FiUser, FiBarChart2, LogOut } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { useQuery } from 'react-query';
import axios from 'axios';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { data: userData } = useQuery(
    'userProfile',
    async () => {
      const response = await axios.get('/api/users/' + user.id);
      return response.data;
    },
    { enabled: !!user }
  );

  const menuItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/quiz', icon: FiBook, label: 'Quiz' },
    { path: '/finance', icon: FiDollarSign, label: 'Finanças' },
    { path: '/investments', icon: FiTrendingUp, label: 'Investimentos' },
    { path: '/learning', icon: FiAward, label: 'Aprendizado' },
    { path: '/profile', icon: FiUser, label: 'Perfil' },
    { path: '/leaderboard', icon: FiBarChart2, label: 'Ranking' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Sidebar */}
      <div style={{
        width: '280px',
        backgroundColor: '#1e293b',
        color: 'white',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <div style={{ marginBottom: '30px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>
            Edu Finace
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>
            Educação Financeira
          </p>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '12px',
            }}>
              <span style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {userData?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600' }}>
                {userData?.name}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                Nível {userData?.level} • {userData?.xp} XP
              </div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1 }}>
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                padding: '12px 16px',
                marginBottom: '8px',
                backgroundColor: isActive(item.path) ? '#3b82f6' : 'transparent',
                color: isActive(item.path) ? 'white' : '#cbd5e1',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                transition: 'all 0.2s'
              }}
            >
              <item.icon style={{ marginRight: '12px', fontSize: '18px' }} />
              {item.label}
            </button>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            padding: '12px 16px',
            backgroundColor: 'transparent',
            color: '#ef4444',
            border: '1px solid #ef4444',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            transition: 'all 0.2s'
          }}
        >
          <LogOut style={{ marginRight: '12px' }} />
          Sair
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <main style={{ padding: '30px' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;