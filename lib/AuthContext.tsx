'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, Profile, Subscription, supabase } from './db';

interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  subscription: Subscription | null;
  role: 'subscriber' | 'administrator' | 'visitor';
  loading: boolean;
  login: (email: string) => Promise<boolean>;
  register: (name: string, email: string, charityId: string, percentage: number, plan: 'monthly' | 'yearly') => Promise<boolean>;
  logout: () => Promise<void>;
  switchUser: (email: string) => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize and load session
  const initializeAuth = async (currentUserEmail?: string) => {
    setLoading(true);
    try {
      if (supabase) {
        // Supabase Live Auth Flow
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          const prof = await db.getProfile(session.user.id);
          setProfile(prof);
          if (prof) {
            const sub = await db.getSubscriptionByUserId(prof.id);
            setSubscription(sub);
          }
        } else {
          setUser(null);
          setProfile(null);
          setSubscription(null);
        }
      } else {
        // Mock Auth Flow
        const storedEmail = currentUserEmail || localStorage.getItem('mock_user_email') || 'john@golf.com';
        const prof = await db.getProfileByEmail(storedEmail);
        if (prof) {
          setUser({ id: prof.id, email: prof.email, name: prof.name });
          setProfile(prof);
          const sub = await db.getSubscriptionByUserId(prof.id);
          setSubscription(sub);
          localStorage.setItem('mock_user_email', storedEmail);
        } else {
          setUser(null);
          setProfile(null);
          setSubscription(null);
        }
      }
    } catch (err) {
      console.error('Auth initialization error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initializeAuth();

    if (supabase) {
      const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          const prof = await db.getProfile(session.user.id);
          setProfile(prof);
          if (prof) {
            const sub = await db.getSubscriptionByUserId(prof.id);
            setSubscription(sub);
          }
        } else {
          setUser(null);
          setProfile(null);
          setSubscription(null);
        }
      });
      return () => {
        authSub.unsubscribe();
      };
    }
  }, []);

  const login = async (email: string): Promise<boolean> => {
    setLoading(true);
    try {
      if (supabase) {
        const { error } = await supabase.auth.signInWithOtp({ email });
        if (error) throw error;
        // In otp, user has to confirm email, but we return true to show instructions
        return true;
      } else {
        const prof = await db.getProfileByEmail(email);
        if (prof) {
          localStorage.setItem('mock_user_email', email);
          setUser({ id: prof.id, email: prof.email, name: prof.name });
          setProfile(prof);
          const sub = await db.getSubscriptionByUserId(prof.id);
          setSubscription(sub);
          return true;
        } else {
          // Auto create user if not exists in mock database to make testing super easy!
          const newId = crypto.randomUUID();
          const newProfile: Profile = {
            id: newId,
            name: email.split('@')[0],
            email: email,
            role: 'subscriber',
            status: 'active',
            created_at: new Date().toISOString()
          };
          await db.createProfile(newProfile);
          localStorage.setItem('mock_user_email', email);
          setUser({ id: newId, email, name: newProfile.name });
          setProfile(newProfile);
          setSubscription(null);
          return true;
        }
      }
    } catch (err) {
      console.error('Login error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    name: string,
    email: string,
    charityId: string,
    percentage: number,
    plan: 'monthly' | 'yearly'
  ): Promise<boolean> => {
    setLoading(true);
    try {
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: 'Password123!', // Standard password for demo purposes
          options: {
            data: { name }
          }
        });
        if (error) throw error;
        if (data.user) {
          const newProfile: Profile = {
            id: data.user.id,
            name,
            email,
            role: 'subscriber',
            status: 'active',
            created_at: new Date().toISOString()
          };
          await db.createProfile(newProfile);
          
          // Create Subscription
          const amount = plan === 'monthly' ? 19.99 : 179.99;
          const now = new Date();
          const ends = new Date();
          if (plan === 'monthly') ends.setMonth(now.getMonth() + 1);
          else ends.setFullYear(now.getFullYear() + 1);

          await db.createSubscription({
            user_id: data.user.id,
            plan_type: plan,
            status: 'active',
            amount,
            charity_id: charityId,
            charity_percentage: percentage,
            starts_at: now.toISOString(),
            ends_at: ends.toISOString()
          });
        }
        return true;
      } else {
        // Mock Flow
        const existing = await db.getProfileByEmail(email);
        if (existing) {
          throw new Error('Email already registered');
        }

        const newId = crypto.randomUUID();
        const newProfile: Profile = {
          id: newId,
          name,
          email,
          role: 'subscriber',
          status: 'active',
          created_at: new Date().toISOString()
        };
        await db.createProfile(newProfile);

        // Create Subscription
        const amount = plan === 'monthly' ? 19.99 : 179.99;
        const now = new Date();
        const ends = new Date();
        if (plan === 'monthly') ends.setMonth(now.getMonth() + 1);
        else ends.setFullYear(now.getFullYear() + 1);

        await db.createSubscription({
          user_id: newId,
          plan_type: plan,
          status: 'active',
          amount,
          charity_id: charityId,
          charity_percentage: percentage,
          starts_at: now.toISOString(),
          ends_at: ends.toISOString()
        });

        localStorage.setItem('mock_user_email', email);
        setUser({ id: newId, email, name });
        setProfile(newProfile);
        const sub = await db.getSubscriptionByUserId(newId);
        setSubscription(sub);
        return true;
      }
    } catch (err) {
      console.error('Registration error:', err);
      alert(err instanceof Error ? err.message : 'Registration failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    if (supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('mock_user_email');
    setUser(null);
    setProfile(null);
    setSubscription(null);
    setLoading(false);
  };

  const switchUser = async (email: string) => {
    await initializeAuth(email);
  };

  const refreshAuth = async () => {
    if (profile?.id) {
      const updatedProf = await db.getProfile(profile.id);
      const updatedSub = await db.getSubscriptionByUserId(profile.id);
      setProfile(updatedProf);
      setSubscription(updatedSub);
    }
  };

  const role = profile ? profile.role : 'visitor';

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      subscription,
      role,
      loading,
      login,
      register,
      logout,
      switchUser,
      refreshAuth
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
