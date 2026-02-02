import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { UsageStats } from "@/components/dashboard/UsageStats";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Image from "next/image";

export default async function DashboardPage() {
    const session = await auth();
    if (!session?.user) return null;

    // Fetch Full Data
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            apiCalls: {
                orderBy: { createdAt: "desc" },
                select: { id: true }
            },
            transactions: {
                orderBy: { createdAt: "desc" },
                where: { type: "consume" }
            }
        }
    });

    if (!user) return null;

    const totalSpent = user.transactions.reduce((acc, t) => acc + t.amount, 0);

    return (
        <div className="space-y-8 animate-fade-in">

            {/* 1. Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
                        {getGreeting()}，{user.username || "Creator"}
                    </h1>
                    <p className="text-slate-400">
                        准备好开始今天的创作了吗？您的算力充足。
                    </p>
                </div>
                <div className="flex gap-3">
                    <Link href="/models?tag=video">
                        <Button className="glass-button rounded-xl border-dashed">
                            <Plus className="w-4 h-4 mr-2" /> 新建视频
                        </Button>
                    </Link>
                    <Link href="/models?tag=image">
                        <Button className="bg-brand-purple hover:bg-brand-purple/90 rounded-xl shadow-[0_0_15px_var(--brand-purple)]">
                            <Plus className="w-4 h-4 mr-2" /> 新建图像
                        </Button>
                    </Link>
                </div>
            </div>

            {/* 2. Visual Stats */}
            <UsageStats
                balance={user.balance}
                totalCalls={user.apiCalls.length}
                spent={totalSpent}
            />

            {/* 3. Recent Creations (Mock for now, replacing table) */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-white">最近创作</h2>
                    <Link href="/dashboard/history" className="text-sm text-brand-purple hover:underline">
                        查看全部
                    </Link>
                </div>

                {/* 占位画廊 - 实际上这应该从 apiCalls 中读取 real images 如果有的话 */}
                {/* 这里展示一个 Empty State 或者 Mock State */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Empty Slot 1 */}
                    <div className="aspect-square rounded-xl bg-white/5 border border-white/5 flex flex-col items-center justify-center text-slate-500 hover:bg-white/10 transition-colors cursor-pointer group">
                        <Plus className="w-8 h-8 mb-2 group-hover:text-white transition-colors" />
                        <span className="text-sm">开始生成</span>
                    </div>
                    {/* Mock Slot 2 */}
                    <div className="aspect-square rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/5 relative overflow-hidden">
                        <div className="absolute inset-0 flex items-center justify-center text-brand-purple/50 font-bold text-4xl select-none">AI</div>
                        <div className="absolute bottom-2 left-2 text-xs text-white/50">Flux v1</div>
                    </div>
                    <div className="aspect-square rounded-xl bg-gradient-to-br from-green-500/20 to-teal-500/20 border border-white/5 relative overflow-hidden">
                        <div className="absolute inset-0 flex items-center justify-center text-brand-green/50 font-bold text-4xl select-none">Vid</div>
                        <div className="absolute bottom-2 left-2 text-xs text-white/50">Sora Turbo</div>
                    </div>
                </div>
            </div>

        </div>
    );
}

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "早上好";
    if (hour < 18) return "下午好";
    return "晚上好";
}
