import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Sparkles,
    Brain,
    MessageSquare,
    Image as ImageIcon,
    Code2,
    Video,
    Music,
    Zap,
    ArrowRight,
    Star,
    Palette,
    Layers,
} from "lucide-react";

// 图标映射
const iconMap: Record<string, React.ElementType> = {
    Brain,
    MessageSquare,
    Image: ImageIcon,
    Code2,
    Video,
    Music,
    Palette,
};

interface ModelGroup {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
    color: string | null;
    description: string | null;
}

interface AIModel {
    id: string;
    name: string;
    provider: string;
    pricePerCall: number;
    description: string | null;
    icon: string | null;
    color: string | null;
    features: string | null;
    isHot: boolean;
    group: ModelGroup | null;
}

export default async function ModelsPage({
    searchParams,
}: {
    searchParams: Promise<{ group?: string }>;
}) {
    const session = await auth();
    const params = await searchParams;
    const activeGroup = params.group || "all";

    // 从数据库获取分组和模型
    const [groups, models] = await Promise.all([
        prisma.modelGroup.findMany({
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
        }),
        prisma.aIModel.findMany({
            where: {
                isActive: true,
                ...(activeGroup !== "all" && { groupId: activeGroup }),
            },
            orderBy: { sortOrder: "asc" },
            include: { group: true },
        }),
    ]);

    const currentGroup = groups.find((g) => g.id === activeGroup);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
            {/* 导航栏 */}
            <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                            灵犀智汇
                        </span>
                    </Link>

                    <div className="flex items-center gap-3">
                        {session ? (
                            <>
                                <Link href="/dashboard">
                                    <Button variant="ghost" className="text-slate-300 hover:text-white">
                                        个人中心
                                    </Button>
                                </Link>
                                <form action="/api/auth/signout" method="POST">
                                    <Button type="submit" variant="ghost" className="text-slate-400 hover:text-red-400">
                                        退出
                                    </Button>
                                </form>
                            </>
                        ) : (
                            <Link href="/login">
                                <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                                    登录使用
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-8">
                <div className="flex gap-8">
                    {/* 左侧分组导航 */}
                    <aside className="w-64 shrink-0">
                        <div className="sticky top-24">
                            <div className="flex items-center gap-2 mb-6">
                                <Layers className="w-5 h-5 text-purple-400" />
                                <h2 className="text-lg font-semibold text-white">模型分类</h2>
                            </div>

                            <nav className="space-y-2">
                                <Link href="/models">
                                    <div
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${activeGroup === "all"
                                            ? "bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 text-white"
                                            : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                                            }`}
                                    >
                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${activeGroup === "all"
                                            ? "bg-gradient-to-br from-purple-500 to-blue-500"
                                            : "bg-slate-800"
                                            }`}>
                                            <Brain className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-medium">全部模型</p>
                                            <p className="text-xs text-slate-500">{models.length} 个可用</p>
                                        </div>
                                    </div>
                                </Link>

                                {groups.map((group) => {
                                    const IconComponent = iconMap[group.icon || "Brain"] || Brain;
                                    const isActive = activeGroup === group.id;
                                    return (
                                        <Link key={group.id} href={`/models?group=${group.id}`}>
                                            <div
                                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${isActive
                                                    ? `bg-gradient-to-r ${group.color || "from-purple-600"}/20 border border-purple-500/30 text-white`
                                                    : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                                                    }`}
                                            >
                                                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isActive
                                                    ? `bg-gradient-to-br ${group.color || "from-purple-500 to-blue-500"}`
                                                    : "bg-slate-800"
                                                    }`}>
                                                    <IconComponent className="w-5 h-5 text-white" />
                                                </div>
                                                <div>
                                                    <p className="font-medium">{group.name}</p>
                                                    <p className="text-xs text-slate-500 truncate max-w-[120px]">
                                                        {group.description}
                                                    </p>
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    </aside>

                    {/* 右侧模型展示区 */}
                    <main className="flex-1 min-w-0">
                        {/* 标题区 */}
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold mb-2">
                                <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                                    {currentGroup ? currentGroup.name : "探索 AI 模型"}
                                </span>
                            </h1>
                            <p className="text-slate-400">
                                {currentGroup
                                    ? currentGroup.description
                                    : "选择您需要的模型，开始创作。支持多种主流大模型，按需计费。"
                                }
                            </p>
                        </div>

                        {/* 模型网格 */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {models.map((model) => {
                                const IconComponent = iconMap[model.icon || "Brain"] || Brain;
                                const features = model.features ? JSON.parse(model.features) : [];

                                return (
                                    <Link key={model.id} href={`/models/${model.id}`}>
                                        <Card className="bg-slate-900/50 border-slate-800 hover:border-purple-500/50 transition-all cursor-pointer group h-full">
                                            <CardHeader className="pb-3">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${model.color || "from-purple-500 to-blue-500"
                                                                } flex items-center justify-center group-hover:scale-110 transition-transform`}
                                                        >
                                                            <IconComponent className="w-6 h-6 text-white" />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <CardTitle className="text-white text-lg">{model.name}</CardTitle>
                                                                {model.isHot && (
                                                                    <Badge className="bg-red-500/20 text-red-400 text-xs">
                                                                        <Star className="w-3 h-3 mr-1" />
                                                                        热门
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <p className="text-sm text-slate-500">{model.provider}</p>
                                                        </div>
                                                    </div>
                                                    <Badge
                                                        variant="outline"
                                                        className="border-purple-500/50 text-purple-400 shrink-0"
                                                    >
                                                        <Zap className="w-3 h-3 mr-1" />
                                                        {model.pricePerCall} 点
                                                    </Badge>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="pt-0">
                                                <CardDescription className="text-slate-400 mb-3 line-clamp-2">
                                                    {model.description}
                                                </CardDescription>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {features.slice(0, 3).map((feature: string) => (
                                                            <span
                                                                key={feature}
                                                                className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300"
                                                            >
                                                                {feature}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <div className="flex items-center text-purple-400 text-sm group-hover:translate-x-1 transition-transform">
                                                        使用
                                                        <ArrowRight className="w-4 h-4 ml-1" />
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                );
                            })}
                        </div>

                        {models.length === 0 && (
                            <div className="text-center py-20">
                                <Brain className="w-16 h-16 mx-auto text-slate-600 mb-4" />
                                <p className="text-slate-500">该分组暂无模型</p>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
