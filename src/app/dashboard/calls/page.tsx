import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/helpers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Sparkles,
    ArrowLeft,
    Bot,
    Zap,
    CheckCircle,
    XCircle,
} from "lucide-react";

export default async function CallsPage({
    searchParams,
}: {
    searchParams: Promise<{ page?: string }>;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    const params = await searchParams;
    const page = parseInt(params.page || "1");
    const pageSize = 20;

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
    });

    if (!user) {
        redirect("/login");
    }

    const [calls, totalCount] = await Promise.all([
        prisma.apiCallLog.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * pageSize,
            take: pageSize,
            include: { model: true },
        }),
        prisma.apiCallLog.count({ where: { userId: user.id } }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    // 统计
    const successCalls = calls.filter(c => c.status === "success").length;
    const totalCost = calls.reduce((acc, c) => acc + c.cost, 0);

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

                    <Link href="/dashboard">
                        <Button variant="ghost" className="text-slate-300 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            返回
                        </Button>
                    </Link>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-8">
                {/* 统计卡片 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">总调用次数</p>
                                    <p className="text-2xl font-bold text-white">{totalCount} 次</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                    <Bot className="w-5 h-5 text-purple-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">成功率</p>
                                    <p className="text-2xl font-bold text-green-400">
                                        {calls.length > 0 ? Math.round((successCalls / calls.length) * 100) : 0}%
                                    </p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                                    <CheckCircle className="w-5 h-5 text-green-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">累计消耗</p>
                                    <p className="text-2xl font-bold text-white">{totalCost} 点</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                    <Zap className="w-5 h-5 text-blue-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* 调用记录 */}
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-white flex items-center gap-2">
                                <Bot className="w-5 h-5 text-purple-400" />
                                调用记录
                            </CardTitle>
                            <CardDescription>共 {totalCount} 条记录</CardDescription>
                        </div>
                        <Link href="/models">
                            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                                <Bot className="w-4 h-4 mr-2" />
                                使用模型
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-800">
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">模型</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">状态</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">消耗</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">时间</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {calls.map((call) => (
                                        <tr key={call.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                                        <Bot className="w-4 h-4 text-purple-400" />
                                                    </div>
                                                    <span className="text-white font-medium">{call.model.name}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                {call.status === "success" ? (
                                                    <Badge className="bg-green-500/20 text-green-400">
                                                        <CheckCircle className="w-3 h-3 mr-1" />
                                                        成功
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-red-500/20 text-red-400">
                                                        <XCircle className="w-3 h-3 mr-1" />
                                                        失败
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-purple-400">-{call.cost} 点</td>
                                            <td className="py-3 px-4 text-slate-400 text-sm">{formatDate(call.createdAt)}</td>
                                        </tr>
                                    ))}
                                    {calls.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="py-12 text-center text-slate-500">
                                                <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                                <p>暂无调用记录</p>
                                                <Link href="/models">
                                                    <Button size="sm" className="mt-4 bg-purple-600 hover:bg-purple-700">
                                                        立即体验
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* 分页 */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between mt-6">
                                <p className="text-sm text-slate-400">第 {page} / {totalPages} 页</p>
                                <div className="flex gap-2">
                                    {page > 1 && (
                                        <Link href={`/dashboard/calls?page=${page - 1}`}>
                                            <Button variant="outline" size="sm" className="border-slate-700">
                                                上一页
                                            </Button>
                                        </Link>
                                    )}
                                    {page < totalPages && (
                                        <Link href={`/dashboard/calls?page=${page + 1}`}>
                                            <Button variant="outline" size="sm" className="border-slate-700">
                                                下一页
                                            </Button>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
