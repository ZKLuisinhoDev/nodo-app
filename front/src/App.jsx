import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CommissionDetail from './pages/CommissionDetail';
import Commissions from './pages/Commissions';
import Campaigns from './pages/Campaigns';
import TeamPool from './pages/TeamPool';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes */}
          <Route path="/campaigns" element={
            <ProtectedRoute><Campaigns /></ProtectedRoute>
          } />
          
          <Route path="/" element={<Navigate to="/campaigns" replace />} />
          
          <Route path="/:campaignId" element={
            <ProtectedRoute><MainLayout /></ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="commissions" element={<Commissions />} />
            <Route path="commissions/:id" element={<CommissionDetail />} />
            <Route path="team" element={<TeamPool />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
