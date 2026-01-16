"use client";

import { SessionProvider } from "next-auth/react";
import { Suspense } from "react";

export default function AdminUsersLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SessionProvider>
            <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
                {children}
            </Suspense>
        </SessionProvider>
    );
}
