import { userApi, type User } from '@entities/user';

export interface LoginParams {
  email: string;
  password: string;
}

export async function login({ email, password }: LoginParams): Promise<User> {
  const authIdentity = await userApi.signInWithPassword(email, password);

  try {
    const profile = await userApi.getUser(authIdentity.id);

    if (profile) {
      return profile;
    }
  } catch (error) {
    console.warn(
      '[features/auth/login] No se pudo cargar el perfil desde profiles. Se usara la identidad autenticada.',
      error,
    );
  }

  return {
    id: authIdentity.id,
    email: authIdentity.email,
    fullName: null,
  };
}
