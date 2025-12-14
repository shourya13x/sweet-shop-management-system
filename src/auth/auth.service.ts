import { Repository } from 'typeorm';
import bcrypt from 'bcrypt';
import { User, UserRole } from './user.entity';

export class AuthService {
  constructor(private userRepository: Repository<User>) {}

  async register(email: string, password: string, role: UserRole = UserRole.USER): Promise<User> {
    // Check if user already exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      role,
    });

    return await this.userRepository.save(user);
  }

  async login(email: string, password: string): Promise<User> {
    // Find user by email
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    return user;
  }
}
