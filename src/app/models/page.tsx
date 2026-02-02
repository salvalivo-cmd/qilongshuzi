import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { ModelGalleryCard } from "@/components/ModelGalleryCard";
import { FilterBar } from "@/components/ModelFilterBar";
import {
    Sparkles,
    Search
} from "lucide-react";

export default async function ModelsPage({
    searchParams,
}: {
    searchParams: Promise<{ group?: string }>;
}) {
    const session = await auth();
    const params = await searchParams;
    const activeGroup = params.group || "all";

    // Data Fetching
    const [groups, models] = await Promise.all([
        prisma.modelGroup.findMany({
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
            select: { id: true, name: true, icon: true } // Optimization
        }),
        prisma.aIModel.findMany({
            where: {
                isActive: true,
                ...(activeGroup !== "all" && { groupId: activeGroup }),
            },
            orderBy: { sortOrder: "asc" },
        }),
    ]);

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* 🔴 NAVIGATION (Consistent Header) */}
            <nav className="fixed top-0 left-0 right-0 z-50 h-20 flex items-center border-b border-white/5 bg-background/80 backdrop-blur-xl">
                <div className="container mx-auto px-6 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">奇龙数字</span>
                    </Link>

                    <div className="flex items-center gap-4">
                        {session ? (
                            <Link href="/dashboard">
                                <Button className="glass-button rounded-full">控制台</Button>
                            </Link>
                        ) : (
                            <Link href="/login">
                                <Button className="bg-brand-purple hover:bg-brand-purple/90 rounded-full">登录</Button>
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            <main className="pt-28 pb-20 container mx-auto px-4 max-w-7xl">

                {/* 1. IMMERSIVE HEADER */}
                <header className="mb-12 text-center relative">
                    <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
                        <span className="block text-white mb-2">探索无限模型</span>
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-purple to-brand-blue">
                            释放您的创造力
                        </span>
                    </h1>

                    {/* Big Glowing Search Bar */}
                    <div className="max-w-2xl mx-auto relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-brand-purple to-brand-blue blur-xl opacity-20 group-hover:opacity-30 transition-opacity rounded-full px-2" />
                        <div className="relative flex items-center bg-white/5 border border-white/10 rounded-full px-6 py-4 backdrop-blur-md focus-within:bg-white/10 focus-within:border-white/20 transition-all">
                            <Search className="w-5 h-5 text-slate-400 mr-3" />
                            <input
                                type="text"
                                placeholder="搜索模型 (e.g. Sora, GPT-4, Midjourney)..."
                                className="bg-transparent border-none outline-none text-white w-full placeholder:text-slate-500"
                            />
                        </div>
                    </div>
                </header>

                {/* 2. FILTER BAR */}
                <div className="mb-8 sticky top-24 z-40 bg-background/50 backdrop-blur-md py-4 -mx-4 px-4 md:mx-0 md:px-0">
                    <FilterBar groups={groups} />
                </div>

                {/* 3. MASONRY GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {models.map((model) => (
                        <ModelGalleryCard key={model.id} model={model} />
                    ))}
                </div>

                {/* Empty State */}
                {models.length === 0 && (
                    <div className="text-center py-32 border border-dashed border-white/10 rounded-3xl bg-white/5">
                        <Sparkles className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                        <p className="text-slate-400 text-lg">暂无相关模型</p>
                        <Button variant="link" className="text-brand-purple mt-2">
                            清除筛选
                        </Button>
                    </div>
                )}
            </main>
        </div>
    );
}
