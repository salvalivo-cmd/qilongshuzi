"use client";

import { SessionProvider } from "next-auth/react";

export default function AdminModelsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <SessionProvider>{children}</SessionProvider>;
}
