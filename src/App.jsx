import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicBirthdayPage } from './pages/PublicBirthdayPage';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';
import { CardEditor } from './pages/CardEditor';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Interactive Birthday greeting route */}
        <Route path="/hbd/:slug" element={<PublicBirthdayPage />} />
        
        {/* Admin Login Route */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/cards/new" element={
          <ProtectedRoute>
            <CardEditor />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/cards/:id/edit" element={
          <ProtectedRoute>
            <CardEditor />
          </ProtectedRoute>
        } />

        {/* Default Fallback Redirects */}
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={
          <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--accent-pink)' }}>404 - Halaman Tidak Ditemukan</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Halaman yang Anda tuju tidak tersedia.</p>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
