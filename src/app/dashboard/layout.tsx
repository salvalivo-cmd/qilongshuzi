import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { MobileNav } from "@/components/dashboard/MobileNav";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/login");
    }

    // Safe user fetch
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { memberLevel: true, balance: true, username: true, phone: true }
    });

    if (!user) {
        redirect("/login");
    }

    const memberLevelMap: Record<number, string> = {
        0: "普通用户",
        1: "月卡会员",
        2: "年卡会员",
    };

    const dashboardUser = {
        name: user.username || `User ${user.phone.slice(-4)}`,
        email: session.user.email || "", // Keep email from session if it exists, or empty
        image: session.user.image,
        level: memberLevelMap[user.memberLevel || 0]
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Desktop Sidebar */}
            <Sidebar user={dashboardUser} />

            {/* Mobile Navigation (Floating Button inside) */}
            <MobileNav user={dashboardUser} />

            <main className="md:pl-64 min-h-screen relative z-0">
                {/* Main content area */}
                <div className="container max-w-7xl mx-auto px-4 py-8 md:py-12 pt-20 md:pt-12">
                    {children}
                </div>
            </main>
        </div>
    );
}
