import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, AuthContextType } from '../api/types';
import { login as apiLogin } from '../api/auth';

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const isAuthenticated = !!user;

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async (username: string, password: string) => {
    const response = await apiLogin(username, password);
    // After login, we need to fetch user info - for now we'll use info from localStorage
    // Since the API returns token but not full user info, we'll need to store user after profile fetch
    // For simplicity, we'll save minimal user info and update when profile is loaded
    const minimalUser: User = {
      id: 0, // Will be updated after we get proper user data
      username,
      fullName: '',
      profilePicture: null,
      position: '',
      department: '',
      isFollowing: false,
      mutualConnectionsCount: 0,
    };
    // Store token info - the actual user will be set when profile loads
    localStorage.setItem('token', response.token);
    setUser(minimalUser);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

