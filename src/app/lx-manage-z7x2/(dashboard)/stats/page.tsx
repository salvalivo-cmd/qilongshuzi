import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatAmount, formatDate } from "@/lib/helpers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConsumptionStats } from "@/components/ConsumptionStats";
import {
    Sparkles,
    ShieldCheck,
    ArrowLeft,
    TrendingUp,
    Calendar,
    DollarSign,
    Users,
    Bot,
} from "lucide-react";

export default async function AdminStatsPage() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
    });

    if (!user || user.role !== "admin") {
        redirect("/dashboard");
    }

    // 获取今日日期范围
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // 获取本周开始
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());

    // 获取本月开始
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    // 统计数据
    const [
        todayRecharge,
        weekRecharge,
        monthRecharge,
        totalRecharge,
        todayCalls,
        totalCalls,
        todayNewUsers,
        totalUsers,
        recentTransactions,
    ] = await Promise.all([
        prisma.transaction.aggregate({
            _sum: { amount: true },
            where: { type: { in: ["recharge", "subscribe"] }, createdAt: { gte: today } },
        }),
        prisma.transaction.aggregate({
            _sum: { amount: true },
            where: { type: { in: ["recharge", "subscribe"] }, createdAt: { gte: weekStart } },
        }),
        prisma.transaction.aggregate({
            _sum: { amount: true },
            where: { type: { in: ["recharge", "subscribe"] }, createdAt: { gte: monthStart } },
        }),
        prisma.transaction.aggregate({
            _sum: { amount: true },
            where: { type: { in: ["recharge", "subscribe"] } },
        }),
        prisma.apiCallLog.count({ where: { createdAt: { gte: today } } }),
        prisma.apiCallLog.count(),
        prisma.user.count({ where: { createdAt: { gte: today } } }),
        prisma.user.count(),
        prisma.transaction.findMany({
            where: { type: { in: ["recharge", "subscribe"] } },
            orderBy: { createdAt: "desc" },
            take: 10,
            include: { user: { select: { phone: true, username: true } } },
        }),
    ]);

    const stats = [
        {
            title: "今日充值",
            value: formatAmount(todayRecharge._sum.amount || 0),
            icon: DollarSign,
            color: "from-green-500 to-emerald-500",
        },
        {
            title: "本周充值",
            value: formatAmount(weekRecharge._sum.amount || 0),
            icon: Calendar,
            color: "from-blue-500 to-cyan-500",
        },
        {
            title: "本月充值",
            value: formatAmount(monthRecharge._sum.amount || 0),
            icon: TrendingUp,
            color: "from-purple-500 to-pink-500",
        },
        {
            title: "累计充值",
            value: formatAmount(totalRecharge._sum.amount || 0),
            icon: DollarSign,
            color: "from-orange-500 to-amber-500",
        },
    ];

    const stats2 = [
        {
            title: "今日调用",
            value: todayCalls.toString(),
            icon: Bot,
            color: "from-indigo-500 to-violet-500",
        },
        {
            title: "累计调用",
            value: totalCalls.toString(),
            icon: Bot,
            color: "from-pink-500 to-rose-500",
        },
        {
            title: "今日新增用户",
            value: todayNewUsers.toString(),
            icon: Users,
            color: "from-teal-500 to-green-500",
        },
        {
            title: "总用户数",
            value: totalUsers.toString(),
            icon: Users,
            color: "from-slate-500 to-slate-400",
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
            {/* 顶部导航 */}
            <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                            灵犀智汇
                        </span>
                        <Badge className="ml-2 bg-red-500/20 text-red-400 border-red-500/30">
                            <ShieldCheck className="w-3 h-3 mr-1" />
                            管理后台
                        </Badge>
                    </Link>

                    <Link href="/lx-manage-z7x2">
                        <Button variant="ghost" className="text-slate-300 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            返回
                        </Button>
                    </Link>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-8">
                <h1 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
                    <TrendingUp className="w-6 h-6 text-purple-400" />
                    数据统计
                </h1>

                {/* 充值统计 */}
                <h2 className="text-lg font-semibold text-slate-300 mb-4">💰 收入统计</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {stats.map((stat) => (
                        <Card key={stat.title} className="bg-slate-900/50 border-slate-800">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-slate-400 mb-1">{stat.title}</p>
                                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                                    </div>
                                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                        <stat.icon className="w-5 h-5 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* 使用统计 */}
                <h2 className="text-lg font-semibold text-slate-300 mb-4">📊 使用统计</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {stats2.map((stat) => (
                        <Card key={stat.title} className="bg-slate-900/50 border-slate-800">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-slate-400 mb-1">{stat.title}</p>
                                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                                    </div>
                                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                        <stat.icon className="w-5 h-5 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* 最近充值记录 */}
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader>
                        <CardTitle className="text-white">最近充值记录</CardTitle>
                        <CardDescription>最新的用户充值和订阅记录</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-800">
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">用户</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">类型</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">金额</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">描述</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">时间</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentTransactions.map((tx) => (
                                        <tr key={tx.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                                            <td className="py-3 px-4 text-white">
                                                {tx.user.username || tx.user.phone}
                                            </td>
                                            <td className="py-3 px-4">
                                                <Badge
                                                    className={
                                                        tx.type === "subscribe"
                                                            ? "bg-purple-500/20 text-purple-400"
                                                            : "bg-green-500/20 text-green-400"
                                                    }
                                                >
                                                    {tx.type === "subscribe" ? "订阅" : "充值"}
                                                </Badge>
                                            </td>
                                            <td className="py-3 px-4 text-green-400 font-medium">
                                                +¥{tx.amount}
                                            </td>
                                            <td className="py-3 px-4 text-slate-300">{tx.description}</td>
                                            <td className="py-3 px-4 text-slate-400 text-sm">
                                                {formatDate(tx.createdAt)}
                                            </td>
                                        </tr>
                                    ))}
                                    {recentTransactions.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-slate-500">
                                                暂无充值记录
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* 会员消费查询 */}
                <div className="mt-8">
                    <h2 className="text-lg font-semibold text-slate-300 mb-4">🔍 会员消费查询</h2>
                    <ConsumptionStats />
                </div>
            </div>
        </div>
    );
}
