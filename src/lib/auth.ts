import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/helpers";

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            name: "credentials",
            credentials: {
                phone: { label: "手机号", type: "text" },
                password: { label: "密码", type: "password" },
            },
            async authorize(credentials) {
                console.log("[AUTH] authorize called with:", { phone: credentials?.phone });

                if (!credentials?.phone || !credentials?.password) {
                    console.log("[AUTH] Missing credentials");
                    return null;
                }

                const user = await prisma.user.findUnique({
                    where: { phone: credentials.phone as string },
                });

                console.log("[AUTH] User found:", user ? { id: user.id, phone: user.phone, role: user.role, status: user.status } : null);

                if (!user || user.status === 0) {
                    console.log("[AUTH] User not found or disabled");
                    return null;
                }

                const isValid = await verifyPassword(
                    credentials.password as string,
                    user.password
                );

                console.log("[AUTH] Password valid:", isValid);

                if (!isValid) {
                    return null;
                }

                return {
                    id: user.id,
                    phone: user.phone,
                    name: user.username || user.phone,
                    role: user.role,
                    balance: user.balance,
                    memberLevel: user.memberLevel,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.phone = (user as { phone?: string }).phone;
                token.role = (user as { role?: string }).role;
                token.balance = (user as { balance?: number }).balance;
                token.memberLevel = (user as { memberLevel?: number }).memberLevel;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                (session.user as { phone?: string }).phone = token.phone as string;
                (session.user as { role?: string }).role = token.role as string;
                (session.user as { balance?: number }).balance = token.balance as number;
                (session.user as { memberLevel?: number }).memberLevel = token.memberLevel as number;
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
    session: {
        strategy: "jwt",
    },
    secret: process.env.AUTH_SECRET,
});
