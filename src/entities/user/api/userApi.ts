import { supabase } from '@shared/api/supabase';

import { mapUser } from '../lib/mapUser';
import type { AuthIdentity, User, UserProfileRecord } from '../model/types';

const PROFILE_TABLE = 'profiles';

export const userApi = {
  async getCurrentAuthIdentity(): Promise<AuthIdentity | null> {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw new Error(error.message);
    }

    const user = data.session?.user;

    if (!user?.id || !user.email) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
    };
  },

  async getUser(userId: string): Promise<User | null> {
    const { data, error } = await supabase
      .from(PROFILE_TABLE)
      .select('id, email, full_name')
      .eq('id', userId)
      .maybeSingle<UserProfileRecord>();

    if (error) {
      throw new Error(error.message);
    }

    return data ? mapUser(data) : null;
  },

  async signInWithPassword(email: string, password: string): Promise<AuthIdentity> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user?.id || !data.user.email) {
      throw new Error('La sesion no devolvio un usuario valido.');
    }

    return {
      id: data.user.id,
      email: data.user.email,
    };
  },

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }
  },
};
