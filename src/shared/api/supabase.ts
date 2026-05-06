import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

import { ENV } from '@shared/config/env';

const ssrStorage = {
  getItem: async () => null,
  removeItem: async () => undefined,
  setItem: async () => undefined,
};

const authStorage =
  Platform.OS === 'web' && typeof window === 'undefined' ? ssrStorage : AsyncStorage;

export const supabase = createClient(ENV.supabaseUrl, ENV.supabaseAnonKey, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
