import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

// 简单的 Admin 检查 (后期应增强)
const ADMIN_EMAILS = ["admin@example.com", "root@lingxi.com", "15000000000@139.com"]; // 假设的管理员检查逻辑

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect("/lx-manage-z7x2/login");
    }

    // TODO: Add Real Admin Check via Database Role
    // For now, we assume if they can access this route middleware/folder, they are admin 
    // (In a real app, strict middleware is needed)

    return (
        <div className="min-h-screen bg-slate-950 text-foreground selection:bg-red-500/30">
            <AdminSidebar />

            <main className="md:pl-64 min-h-screen relative z-0">
                <div className="container max-w-7xl mx-auto px-4 py-8 md:py-12">
                    {children}
                </div>
            </main>
        </div>
    );
}
