import React from 'react';
import { Navigate } from 'react-router-dom';

export const ProtectedRoute = ({ user, profile, adminOnly = false, children }) => {
  if (!user && !profile) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && profile?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
