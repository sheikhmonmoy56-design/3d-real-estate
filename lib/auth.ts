import 'server-only';
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { authConfig } from '@/lib/auth.config';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { User } from '@/models/User';
import { logAdminActivity } from '@/lib/audit';
import { checkRateLimit } from '@/lib/rate-limit';

const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  rememberMe: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v === true || v === 'true'),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        rememberMe: { label: 'Remember Me', type: 'text' },
      },
      async authorize(rawCredentials, req) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const email = parsed.data.email.toLowerCase();
        const password = parsed.data.password;
        const rememberMe = parsed.data.rememberMe;

        const ip =
          req?.headers?.get?.('x-forwarded-for')?.split(',')[0]?.trim() ||
          req?.headers?.get?.('x-real-ip') ||
          'local';
        const rl = checkRateLimit(`auth-login:${ip}:${email}`, 15, 5 * 60_000);
        if (!rl.allowed) {
          return null;
        }

        await connectToDatabase();
        await ensureSeedData();

        const user = await User.findOne({ email }).select('+passwordHash');
        if (!user || user.status !== 'active') {
          return null;
        }

        const passwordMatch = await bcrypt.compare(password, user.passwordHash);
        if (!passwordMatch) {
          return null;
        }

        const userAgent =
          req?.headers?.get?.('user-agent')?.slice(0, 180) || 'Browser';

        await User.updateOne(
          { _id: user._id },
          {
            $set: { lastLoginAt: new Date() },
            $push: {
              loginHistory: {
                $each: [{ ip, userAgent, loggedInAt: new Date() }],
                $slice: -20,
              },
            },
          }
        );

        if (user.role === 'admin') {
          await logAdminActivity({
            actorId: user._id,
            actorEmail: user.email,
            actorName: user.name,
            action: 'ADMIN_LOGIN',
            entityType: 'Auth',
            entityId: String(user._id),
            summary: `Admin signed in (${ip})`,
            ipAddress: ip,
          });
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          image: user.avatar || '/images/agent-elena.jpg',
          role: user.role,
          rememberMe,
        };
      },
    }),
  ],
});
