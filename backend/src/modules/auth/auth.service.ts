import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PrismaService } from '../../database/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private supabaseAdmin: SupabaseClient | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private getSupabaseClient(preferServiceRole = true): SupabaseClient | null {
    const supabaseUrl = process.env.SUPABASE_URL || '';
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    const anonKey = process.env.SUPABASE_ANON_KEY || '';
    const key = preferServiceRole ? serviceKey || anonKey : anonKey || serviceKey;

    if (
      !supabaseUrl ||
      supabaseUrl.includes('your-project') ||
      !key ||
      key.includes('your_supabase')
    ) {
      return null;
    }

    if (preferServiceRole && serviceKey && this.supabaseAdmin) {
      return this.supabaseAdmin;
    }

    const client = createClient(supabaseUrl, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (preferServiceRole && serviceKey) {
      this.supabaseAdmin = client;
    }

    return client;
  }

  private hasServiceRoleKey(): boolean {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    return Boolean(key && !key.includes('your_supabase'));
  }

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const name = dto.name.trim();

    const existing = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    let supabaseUid = dto.supabaseUid || null;

    // Provision corresponding user in Supabase Auth when service role key is configured
    if (!supabaseUid && this.hasServiceRoleKey() && !email.endsWith('@assessment.test')) {
      const adminClient = this.getSupabaseClient(true);
      if (adminClient) {
        const { data: created, error } = await adminClient.auth.admin.createUser({
          email,
          password: dto.password,
          email_confirm: true,
          user_metadata: { name },
          app_metadata: { role: dto.role },
        });

        if (error) {
          this.logger.warn(`Supabase Auth createUser skipped for ${email}: ${error.message}`);
        } else if (created?.user?.id) {
          supabaseUid = created.user.id;
        }
      }
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: dto.role,
        supabaseUid,
      },
    });

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      },
      accessToken: token,
    };
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    let isAuthenticated = false;
    if (user.password) {
      isAuthenticated = await bcrypt.compare(dto.password, user.password);
    }

    // Fallback: verify against Supabase Auth if user has no local hash
    if (!isAuthenticated && user.supabaseUid) {
      const client = this.getSupabaseClient(false);
      if (client) {
        const { data, error } = await client.auth.signInWithPassword({
          email,
          password: dto.password,
        });
        isAuthenticated = !error && Boolean(data.user);
      }
    }

    if (!isAuthenticated) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Role-portal verification
    if (dto.role && user.role !== dto.role) {
      throw new UnauthorizedException(
        `Invalid email or password. This account is registered as a ${user.role.toLowerCase()}, but you are trying to sign in through the ${dto.role.toLowerCase()} portal.`,
      );
    }

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      },
      accessToken: token,
    };
  }

  async exchangeSupabaseToken(payload: {
    accessToken: string;
    expectedRole?: string;
    fallbackName?: string;
  }) {
    const client = this.getSupabaseClient(true);
    if (!client) {
      throw new UnauthorizedException('Supabase Auth is not configured on the server');
    }

    const { data, error } = await client.auth.getUser(payload.accessToken);
    if (error || !data?.user || !data.user.email) {
      throw new UnauthorizedException('Invalid or expired Supabase session');
    }

    const sbUser = data.user;
    const email = sbUser.email.toLowerCase().trim();

    let user = await this.prisma.user.findFirst({
      where: {
        OR: [{ supabaseUid: sbUser.id }, { email }],
      },
    });

    // Authorization role comes from app_metadata (never user_metadata) or existing DB record
    const appRole =
      typeof sbUser.app_metadata?.role === 'string' &&
      (sbUser.app_metadata.role === 'TEACHER' || sbUser.app_metadata.role === 'STUDENT')
        ? sbUser.app_metadata.role
        : null;

    if (!user) {
      const assignedRole =
        appRole ||
        (payload.expectedRole === 'TEACHER' || payload.expectedRole === 'STUDENT'
          ? payload.expectedRole
          : 'STUDENT');

      const displayName =
        (typeof sbUser.user_metadata?.name === 'string' && sbUser.user_metadata.name.trim()) ||
        payload.fallbackName?.trim() ||
        email.split('@')[0];

      user = await this.prisma.user.create({
        data: {
          email,
          name: displayName,
          role: assignedRole,
          supabaseUid: sbUser.id,
        },
      });
    } else if (!user.supabaseUid) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { supabaseUid: sbUser.id },
      });
    }

    if (payload.expectedRole && user.role !== payload.expectedRole) {
      throw new UnauthorizedException(
        `This account is registered as a ${user.role.toLowerCase()}, not a ${payload.expectedRole.toLowerCase()}.`,
      );
    }

    const token = this.generateToken(user);
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      },
      accessToken: token,
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User profile not found');
    }

    return user;
  }

  async checkSupabaseStatus() {
    const dbUrl = process.env.DATABASE_URL || '';
    const supabaseUrl = process.env.SUPABASE_URL || '';
    const anonKey = process.env.SUPABASE_ANON_KEY || '';
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

    const isPostgres = dbUrl.startsWith('postgresql:') || dbUrl.startsWith('postgres:');
    const isSupabaseUrlPlaceholder =
      !supabaseUrl ||
      supabaseUrl.includes('your-project-id') ||
      supabaseUrl.includes('your-project');

    let supabaseClientHealthy = false;
    let supabaseClientError: string | null = null;
    let registeredUsersInActiveDb = 0;

    try {
      registeredUsersInActiveDb = await this.prisma.user.count();
    } catch {
      // ignore
    }

    const client = this.getSupabaseClient(true);
    if (!isSupabaseUrlPlaceholder && client) {
      try {
        const { error } = await client.from('users').select('id').limit(1);
        if (error) {
          supabaseClientError = error.message;
        } else {
          supabaseClientHealthy = true;
        }
      } catch (err: any) {
        supabaseClientError = err.message;
      }
    }

    return {
      activeDatabase: isPostgres ? 'Supabase PostgreSQL' : 'Local SQLite (dev.db)',
      databaseUrlMasked: isPostgres
        ? dbUrl.replace(/:([^:@]+)@/, ':****@')
        : dbUrl,
      supabaseUrl: isSupabaseUrlPlaceholder ? 'NOT CONFIGURED' : supabaseUrl,
      hasAnonKey: !!anonKey && !anonKey.includes('your_supabase'),
      hasServiceRoleKey: !!serviceKey && !serviceKey.includes('your_supabase'),
      supabaseClientHealthy,
      supabaseClientError,
      recordsInActiveDatabase: {
        users: registeredUsersInActiveDb,
      },
    };
  }

  private generateToken(user: { id: string; email: string; role: string; name: string }) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };
    return this.jwtService.sign(payload);
  }
}
