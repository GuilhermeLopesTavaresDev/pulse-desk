import { AppError } from '../../../plugins/error-handler.plugin';
import { usersRepository, UserRecord } from '../repositories/users.repository';
import { LoginUserInput, RegisterUserInput } from '../schemas/users.schema';
import { signAuthToken } from '../utils/jwt.util';
import { hashPassword, verifyPassword } from '../utils/password.util';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'agent' | 'viewer';
  active: boolean;
  created_at: string;
}

function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active,
    created_at: user.created_at,
  };
}

export const usersService = {
  async register(input: RegisterUserInput): Promise<{ token: string; user: PublicUser }> {
    const existing = await usersRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError('E-mail já cadastrado na plataforma.', 409, 'EMAIL_ALREADY_EXISTS');
    }

    const passwordHash = await hashPassword(input.password);
    const created = await usersRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
    });

    const token = signAuthToken({
      sub: created.id,
      email: created.email,
      name: created.name,
      role: created.role,
    });

    return { token, user: toPublicUser(created) };
  },

  async login(input: LoginUserInput): Promise<{ token: string; user: PublicUser }> {
    const user = await usersRepository.findByEmail(input.email);
    if (!user || !user.password_hash || !user.active) {
      throw new AppError('Credenciais inválidas.', 401, 'INVALID_CREDENTIALS');
    }

    const valid = await verifyPassword(input.password, user.password_hash);
    if (!valid) {
      throw new AppError('Credenciais inválidas.', 401, 'INVALID_CREDENTIALS');
    }

    const token = signAuthToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return { token, user: toPublicUser(user) };
  },

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new AppError('Usuário não encontrado.', 404, 'USER_NOT_FOUND');
    }
    return toPublicUser(user);
  },
};
