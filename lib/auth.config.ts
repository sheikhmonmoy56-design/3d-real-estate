import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  trustHost: true,
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days max when Remember Me is enabled
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? 'customer';
        const remember = user.rememberMe !== false;
        token.customExp =
          Date.now() + (remember ? 30 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000);
      }

      if (
        typeof token.customExp === 'number' &&
        Date.now() > token.customExp
      ) {
        return null;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user && token) {
        session.user.id = String(token.id ?? token.sub ?? '');
        session.user.role =
          token.role === 'admin' ? 'admin' : 'customer';
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
