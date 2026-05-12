import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import GeneratorPage from './pages/GeneratorPage.jsx';
import EditorPage from './pages/EditorPage.jsx';
import ChatHistoryPage from './pages/ChatHistoryPage.jsx';
import AppFooter from './components/AppFooter.jsx';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function TopBar() {
  const { isAuthenticated, user, logout } = useAuth();
  if (!isAuthenticated) return null;
  return (
    <header className="topbar">
      <Link to="/" className="topbar-brand" style={{ color: 'inherit', textDecoration: 'none' }}>
        AI Site Builder
      </Link>
      <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{user?.email}</span>
        <button type="button" className="btn btn-ghost" onClick={logout}>
          Log out
        </button>
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <TopBar />
      <main className="app-main">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <DashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/new"
            element={
              <PrivateRoute>
                <GeneratorPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/editor/:projectId"
            element={
              <PrivateRoute>
                <EditorPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/projects/:projectId/chat"
            element={
              <PrivateRoute>
                <ChatHistoryPage />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <AppFooter />
    </div>
  );
}
