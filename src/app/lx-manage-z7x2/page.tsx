import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatAmount, formatPoints, formatDate } from "@/lib/helpers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Sparkles,
    Users,
    Wallet,
    TrendingUp,
    Bot,
    ArrowUpRight,
    ShieldCheck,
    Settings,
    Package,
    BarChart3,
    Key,
} from "lucide-react";

export default async function AdminPage() {
    const session = await auth();

    if (!session?.user) {
        redirect("/lx-manage-z7x2/login");
    }

    // 检查是否为管理员
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
    });

    if (!user || user.role !== "admin") {
        redirect("/dashboard");
    }

    // 统计数据
    const [userCount, todayUsers, totalTransactions, todayTransactions, totalCalls] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({
            where: {
                createdAt: {
                    gte: new Date(new Date().setHours(0, 0, 0, 0)),
                },
            },
        }),
        prisma.transaction.aggregate({
            _sum: { amount: true },
            where: { type: "recharge" },
        }),
        prisma.transaction.aggregate({
            _sum: { amount: true },
            where: {
                type: "recharge",
                createdAt: {
                    gte: new Date(new Date().setHours(0, 0, 0, 0)),
                },
            },
        }),
        prisma.apiCallLog.count(),
    ]);

    // 最近注册用户
    const recentUsers = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
            id: true,
            phone: true,
            username: true,
            balance: true,
            memberLevel: true,
            createdAt: true,
        },
    });

    const stats = [
        {
            title: "总用户数",
            value: userCount.toString(),
            subtitle: `今日新增 ${todayUsers}`,
            icon: Users,
            color: "from-blue-500 to-cyan-500",
        },
        {
            title: "总充值金额",
            value: formatAmount(totalTransactions._sum.amount || 0),
            subtitle: `今日 ${formatAmount(todayTransactions._sum.amount || 0)}`,
            icon: Wallet,
            color: "from-green-500 to-emerald-500",
        },
        {
            title: "API 调用次数",
            value: totalCalls.toString(),
            subtitle: "累计调用",
            icon: Bot,
            color: "from-purple-500 to-pink-500",
        },
        {
            title: "活跃度",
            value: "98%",
            subtitle: "系统正常运行",
            icon: TrendingUp,
            color: "from-orange-500 to-amber-500",
        },
    ];

    const adminMenus = [
        { name: "会员管理", icon: Users, href: "/lx-manage-z7x2/users", desc: "查看和管理所有会员" },
        { name: "模型定价", icon: Bot, href: "/lx-manage-z7x2/models", desc: "设置各模型调用价格" },
        { name: "套餐管理", icon: Package, href: "/lx-manage-z7x2/packages", desc: "管理充值套餐定价" },
        { name: "数据统计", icon: BarChart3, href: "/lx-manage-z7x2/stats", desc: "查看详细数据报表" },
        { name: "API Key", icon: Key, href: "/lx-manage-z7x2/apikeys", desc: "管理第三方 API 密钥" },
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

                    <Link href="/dashboard">
                        <Button variant="ghost" className="text-slate-300 hover:text-white">
                            返回前台
                        </Button>
                    </Link>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-8">
                {/* 统计卡片 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {stats.map((stat) => (
                        <Card key={stat.title} className="bg-slate-900/50 border-slate-800">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-slate-400 mb-1">{stat.title}</p>
                                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                                        <p className="text-sm text-slate-500 mt-1">{stat.subtitle}</p>
                                    </div>
                                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} bg-opacity-20 flex items-center justify-center`}>
                                        <stat.icon className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* 功能入口 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {adminMenus.map((menu) => (
                        <Link key={menu.name} href={menu.href}>
                            <Card className="bg-slate-900/50 border-slate-800 hover:border-purple-500/50 transition-all cursor-pointer group">
                                <CardContent className="p-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
                                            <menu.icon className="w-5 h-5 text-purple-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-white">{menu.name}</h3>
                                            <p className="text-sm text-slate-400">{menu.desc}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                {/* 最近注册用户 */}
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-white">最近注册用户</CardTitle>
                            <CardDescription>新注册的会员信息</CardDescription>
                        </div>
                        <Link href="/lx-manage-z7x2/users">
                            <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
                                查看全部
                                <ArrowUpRight className="w-4 h-4 ml-1" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-800">
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">用户</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">手机号</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">余额</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">会员等级</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">注册时间</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentUsers.map((u) => (
                                        <tr key={u.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                                            <td className="py-3 px-4">
                                                <span className="text-white">{u.username || "未设置"}</span>
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className="text-slate-300">{u.phone}</span>
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className="text-purple-400">{formatPoints(u.balance)}</span>
                                            </td>
                                            <td className="py-3 px-4">
                                                <Badge
                                                    className={
                                                        u.memberLevel === 0
                                                            ? "bg-slate-500/20 text-slate-400"
                                                            : u.memberLevel === 1
                                                                ? "bg-blue-500/20 text-blue-400"
                                                                : "bg-purple-500/20 text-purple-400"
                                                    }
                                                >
                                                    {u.memberLevel === 0 ? "普通" : u.memberLevel === 1 ? "月卡" : "年卡"}
                                                </Badge>
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className="text-slate-400 text-sm">{formatDate(u.createdAt)}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
