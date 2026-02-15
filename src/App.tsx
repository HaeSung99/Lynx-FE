import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider } from 'antd';
import koKR from 'antd/locale/ko_KR';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HomeProvider } from './context/HomeContext';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

function LayoutRoutes() {
  const { isAuthenticated, isLoading, logout } = useAuth();

  if (isLoading) {
    return <div style={{ padding: 48, textAlign: 'center' }}>로딩 중...</div>;
  }

  return (
    <HomeProvider>
      <AppLayout isAuthenticated={isAuthenticated} onLogout={logout}>
        <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <Login />
          }
        />
        <Route
          path="/register"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <Register />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </HomeProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={koKR}>
        <BrowserRouter>
          <AuthProvider>
            <LayoutRoutes />
          </AuthProvider>
        </BrowserRouter>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
