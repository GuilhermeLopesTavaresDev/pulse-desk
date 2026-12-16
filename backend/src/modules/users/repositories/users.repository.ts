import { query } from '../../../config/database';
import { loadSql } from '../../pulse_desk/utils/sql-loader.util';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password_hash?: string;
  role: 'admin' | 'agent' | 'viewer';
  active: boolean;
  created_at: string;
  updated_at: string;
}

export const usersRepository = {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const sql = loadSql('users/sql/users/get_user_by_email.sql');
    const result = await query<UserRecord>(sql, [email]);
    return result.rows[0] ?? null;
  },

  async findById(id: string): Promise<UserRecord | null> {
    const sql = loadSql('users/sql/users/get_user_by_id.sql');
    const result = await query<UserRecord>(sql, [id]);
    return result.rows[0] ?? null;
  },

  async create(params: {
    name: string;
    email: string;
    passwordHash: string;
    role: 'admin' | 'agent' | 'viewer';
  }): Promise<UserRecord> {
    const sql = loadSql('users/sql/users/create_user.sql');
    const result = await query<UserRecord>(sql, [
      params.name,
      params.email,
      params.passwordHash,
      params.role,
    ]);
    return result.rows[0];
  },
};
