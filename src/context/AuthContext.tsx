import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { storage } from '../services/storage';

interface AuthContextType {
  user: UserProfile;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register' | 'forgot';
  authModalTab: 'login' | 'register' | 'forgot';
  openAuthModal: (mode?: 'login' | 'register' | 'forgot') => void;
  closeAuthModal: () => void;
  login: (emailOrPhone: string, pass: string, role?: 'user' | 'admin') => Promise<{ success: boolean; message?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean }>;
  register: (name: string, email: string, phone: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  toggleAdminRole: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(() => storage.getUser());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot'>('login');

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setUser(storage.getUser());
    });
    return unsub;
  }, []);

  const openAuthModal = (mode: 'login' | 'register' | 'forgot' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = async (emailOrPhone: string, _pass: string, role?: 'user' | 'admin') => {
    const isEmail = emailOrPhone.includes('@');
    const updated = storage.updateUser({
      email: isEmail ? emailOrPhone : user.email,
      phone: !isEmail ? emailOrPhone : user.phone,
      name: isEmail ? emailOrPhone.split('@')[0] : user.name || 'Traveler',
      role: role || user.role || 'user',
    });
    setUser(updated);
    setIsAuthenticated(true);
    closeAuthModal();
    return { success: true };
  };

  const loginWithGoogle = async () => {
    const updated = storage.updateUser({
      name: user.name || 'Demo Traveler',
      email: user.email || 'traveler@skywings-demo.local',
      avatar: '',
    });
    setUser(updated);
    setIsAuthenticated(true);
    closeAuthModal();
    return { success: true };
  };

  const register = async (name: string, email: string, phone: string, _pass: string) => {
    const updated = storage.updateUser({
      name,
      email,
      phone,
      skyMilesNumber: `SW-${Math.floor(100000 + Math.random() * 900000)}`,
      skyMilesTier: 'Silver',
      skyMilesBalance: 1000,
    });
    setUser(updated);
    setIsAuthenticated(true);
    closeAuthModal();
    return { success: true };
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    const updated = storage.updateUser(data);
    setUser(updated);
  };

  const toggleAdminRole = () => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    const updated = storage.updateUser({ role: newRole });
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAdmin: user.role === 'admin',
        isAuthModalOpen,
        authModalMode,
        authModalTab: authModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        loginWithGoogle,
        register,
        logout,
        updateProfile,
        toggleAdminRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
