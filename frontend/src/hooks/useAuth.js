import { useContext } from 'react';
import { AuthContext } from '../pages/_app';

/**
 * Custom hook to access authentication context
 * 
 * Usage:
 * const { user, login, logout, checkAuth } = useAuth();
 */
export default function useAuth() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within AuthContext Provider');
  }
  
  return context;
}