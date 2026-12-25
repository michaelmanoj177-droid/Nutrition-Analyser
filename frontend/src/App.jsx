import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './components/AppLayout'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import UploadFood from './pages/UploadFood'
import BarcodeScanner from './pages/BarcodeScanner'
import MealHistory from './pages/MealHistory'
import Reports from './pages/Reports'
import AnalyzeMeal from './pages/AnalyzeMeal'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analyze-meal" element={<AnalyzeMeal />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/upload-food" element={<UploadFood />} />
        <Route path="/barcode" element={<BarcodeScanner />} />
        <Route path="/meals" element={<MealHistory />} />
        <Route path="/reports" element={<Reports />} />
      </Route>


      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
