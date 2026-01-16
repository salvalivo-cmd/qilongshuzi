import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPoints, formatDate } from "@/lib/helpers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Sparkles,
    ArrowLeft,
    History,
    Wallet,
    TrendingDown,
    TrendingUp,
    CreditCard,
} from "lucide-react";

export default async function TransactionsPage({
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

    const [transactions, totalCount] = await Promise.all([
        prisma.transaction.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * pageSize,
            take: pageSize,
        }),
        prisma.transaction.count({ where: { userId: user.id } }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    // 统计数据
    const totalRecharge = transactions
        .filter(t => t.type === "recharge" || t.type === "subscribe")
        .reduce((acc, t) => acc + (t.points || 0), 0);

    const totalConsume = transactions
        .filter(t => t.type === "consume")
        .reduce((acc, t) => acc + Math.abs(t.points || 0), 0);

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
                                    <p className="text-sm text-slate-400 mb-1">当前余额</p>
                                    <p className="text-2xl font-bold text-white">{formatPoints(user.balance)}</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                                    <Wallet className="w-5 h-5 text-green-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">累计充值</p>
                                    <p className="text-2xl font-bold text-green-400">+{formatPoints(totalRecharge)}</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                    <TrendingUp className="w-5 h-5 text-blue-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">累计消费</p>
                                    <p className="text-2xl font-bold text-red-400">-{formatPoints(totalConsume)}</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                                    <TrendingDown className="w-5 h-5 text-red-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* 交易记录 */}
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-white flex items-center gap-2">
                                <History className="w-5 h-5 text-purple-400" />
                                交易明细
                            </CardTitle>
                            <CardDescription>共 {totalCount} 条记录</CardDescription>
                        </div>
                        <Link href="/pricing">
                            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                                <CreditCard className="w-4 h-4 mr-2" />
                                充值
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-800">
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">类型</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">描述</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">点数变动</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">余额</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">时间</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map((tx) => (
                                        <tr key={tx.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                                            <td className="py-3 px-4">
                                                <Badge
                                                    className={
                                                        tx.type === "recharge"
                                                            ? "bg-green-500/20 text-green-400"
                                                            : tx.type === "subscribe"
                                                                ? "bg-purple-500/20 text-purple-400"
                                                                : "bg-red-500/20 text-red-400"
                                                    }
                                                >
                                                    {tx.type === "recharge" ? "充值" : tx.type === "subscribe" ? "订阅" : "消费"}
                                                </Badge>
                                            </td>
                                            <td className="py-3 px-4 text-white">{tx.description}</td>
                                            <td className="py-3 px-4">
                                                <span
                                                    className={
                                                        tx.type === "consume" ? "text-red-400" : "text-green-400"
                                                    }
                                                >
                                                    {tx.type === "consume" ? "" : "+"}
                                                    {tx.points} 点
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-slate-300">
                                                {tx.balanceAfter !== null ? formatPoints(tx.balanceAfter) : "-"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-400 text-sm">{formatDate(tx.createdAt)}</td>
                                        </tr>
                                    ))}
                                    {transactions.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="py-12 text-center text-slate-500">
                                                <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                                <p>暂无交易记录</p>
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
                                        <Link href={`/dashboard/transactions?page=${page - 1}`}>
                                            <Button variant="outline" size="sm" className="border-slate-700">
                                                上一页
                                            </Button>
                                        </Link>
                                    )}
                                    {page < totalPages && (
                                        <Link href={`/dashboard/transactions?page=${page + 1}`}>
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
