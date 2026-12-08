import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AccountLayout from './components/layout/AccountLayout.jsx';
import AuthProvider from './contexts/AuthProvider.jsx';
import ActivityPage from './pages/ActivityPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HowItWorksPage from './pages/HowItWorksPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import StatementsPage from './pages/StatementsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import AlertsPage from './pages/AlertsPage.jsx';
import ScanPage from './pages/ScanPage.jsx';
import ProfitPage from './pages/ProfitPage.jsx';
import GuestRoute from './routing/GuestRoute.jsx';
import ProtectedRoute from './routing/ProtectedRoute.jsx';
import AdminLayout from './admin/AdminLayout.jsx';
import AdminPage from './admin/AdminPage.jsx';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminPage section="dashboard" />} />
            <Route path=":section" element={<AdminPage />} />
          </Route>
          <Route element={<GuestRoute />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignupPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<AccountLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="activity" element={<ActivityPage />} />
              <Route path="how-it-works" element={<HowItWorksPage />} />
              <Route path="statements" element={<StatementsPage />} />
              <Route path="search" element={<SearchPage />} />
              <Route path="scan" element={<ScanPage />} />
              <Route path="alerts" element={<AlertsPage />} />
              <Route path="profit" element={<ProfitPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
