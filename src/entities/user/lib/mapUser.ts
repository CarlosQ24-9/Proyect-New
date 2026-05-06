import type { User, UserProfileRecord } from '../model/types';

export function mapUser(record: UserProfileRecord): User {
  return {
    id: record.id,
    email: record.email ?? '',
    fullName: record.full_name,
  };
}
