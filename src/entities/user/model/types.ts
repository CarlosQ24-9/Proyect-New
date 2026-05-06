export interface User {
  id: string;
  email: string;
  fullName: string | null;
}

export interface UserProfileRecord {
  id: string;
  email: string | null;
  full_name: string | null;
}

export interface AuthIdentity {
  id: string;
  email: string;
}
