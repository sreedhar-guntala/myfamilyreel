import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Session, User as SupabaseUser } from '@supabase/supabase-js'

export interface UserProfile {
  id: string
  email: string
  full_name: string
  role: 'admin' | 'member' | 'guest'
  avatar_url?: string
}

type AuthStatus = 'initializing' | 'recovering' | 'authenticated' | 'unauthenticated';

interface AuthContextType {
  user: UserProfile | null
  members: UserProfile[]
  login: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, fullName: string) => Promise<{ data: { user: SupabaseUser | null; session: Session | null; }; error: any }>
  logout: () => Promise<void>
  isAuthenticated: boolean
  authStatus: AuthStatus
  addMember: (member: Omit<UserProfile, 'id' | 'avatar_url'>) => Promise<any>
  updateMember: (member: UserProfile) => Promise<any>
  deleteMember: (memberId: string) => Promise<any>
  updateUserAvatar: (avatarFile: File) => Promise<void>
  sendPasswordReset: (email: string) => Promise<{ error: any }>
  updatePassword: (password: string) => Promise<{ error: any }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [members, setMembers] = useState<UserProfile[]>([])
  const [authStatus, setAuthStatus] = useState<AuthStatus>('initializing');

  useEffect(() => {
    const fetchUserProfile = async (sessionUser: SupabaseUser) => {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', sessionUser.id)
        .single();
      
      if (error) {
        console.error('Error fetching profile:', error);
        setUser(null);
        setAuthStatus('unauthenticated');
      } else {
        setUser(profile);
        setAuthStatus('authenticated');
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (_event === 'PASSWORD_RECOVERY') {
        setAuthStatus('recovering');
      } else if (session?.user) {
        fetchUserProfile(session.user);
      } else {
        setUser(null);
        setAuthStatus('unauthenticated');
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchMembers();
    } else {
      setMembers([]);
    }
  }, [user]);

  const fetchMembers = async () => {
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) console.error('Error fetching members:', error);
    else setMembers(data || []);
  };

  const login = async (email: string, password: string) => {
    return supabase.auth.signInWithPassword({ email, password });
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          full_name: fullName,
        }
      }
    });
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setMembers([]);
  };
  
  const addMember = async (memberData: Omit<UserProfile, 'id' | 'avatar_url'>) => {
    const { data, error } = await supabase.functions.invoke('invite-user', {
        body: { 
            invite_email: memberData.email, 
            invite_full_name: memberData.full_name, 
            invite_role: memberData.role 
        }
    });
    if (!error) await fetchMembers();
    return { data, error };
  };

  const updateMember = async (updatedMemberData: UserProfile) => {
    const { data, error } = await supabase
      .from('profiles')
      .update({ full_name: updatedMemberData.full_name, role: updatedMemberData.role })
      .eq('id', updatedMemberData.id);
    if (!error) await fetchMembers();
    return { data, error };
  };

  const deleteMember = async (memberId: string) => {
    const { data, error } = await supabase.functions.invoke('delete-user', {
        body: { user_id: memberId }
    });
    if (!error) await fetchMembers();
    return { data, error };
  };
  
  const updateUserAvatar = async (avatarFile: File) => {
    if (!user) throw new Error("No user logged in");

    const filePath = `${user.id}/${Date.now()}`;
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, avatarFile);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    if (!data.publicUrl) throw new Error("Could not get public URL for avatar.");

    const { data: updatedUser, error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: data.publicUrl })
      .eq('id', user.id)
      .select()
      .single();

    if (updateError) throw updateError;
    
    setUser(updatedUser);
  };

  const sendPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });
    return { error };
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return { error };
  };

  const value = {
    user,
    members,
    login,
    signUp,
    logout,
    isAuthenticated: authStatus === 'authenticated',
    authStatus,
    addMember,
    updateMember,
    deleteMember,
    updateUserAvatar,
    sendPasswordReset,
    updatePassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
