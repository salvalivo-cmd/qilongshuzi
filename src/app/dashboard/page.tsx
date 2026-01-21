import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPoints, formatAmount, formatDate } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    Sparkles,
    Wallet,
    CreditCard,
    History,
    Settings,
    LogOut,
    Crown,
    Zap,
    TrendingUp,
    ArrowUpRight,
    Bot,
    Video,
    Download,
} from "lucide-react";

export default async function DashboardPage() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    // 获取用户完整信息
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            transactions: {
                orderBy: { createdAt: "desc" },
                take: 5,
            },
            apiCalls: {
                orderBy: { createdAt: "desc" },
                take: 5,
                include: { model: true },
            },
        },
    });

    if (!user) {
        redirect("/login");
    }

    // 统计数据
    const totalSpent = user.transactions
        .filter((t) => t.type === "consume")
        .reduce((acc, t) => acc + t.amount, 0);

    const totalCalls = user.apiCalls.length;

    // 获取最近的生成历史记录
    const historyLogs = await prisma.apiCallLog.findMany({
        where: {
            userId: user.id,
            status: 'success',
            resultUrl: { not: null }
        },
        include: {
            model: true
        },
        orderBy: {
            createdAt: 'desc'
        },
        take: 10 // 显示最近10条
    });


    const memberLevelMap: Record<number, { name: string; color: string }> = {
        0: { name: "普通用户", color: "bg-slate-500" },
        1: { name: "月卡会员", color: "bg-blue-500" },
        2: { name: "年卡会员", color: "bg-purple-500" },
    };

    const memberInfo = memberLevelMap[user.memberLevel] || memberLevelMap[0];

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
                    </Link>

                    <div className="flex items-center gap-4">
                        <Link href="/models">
                            <Button variant="ghost" className="text-slate-300 hover:text-white">
                                <Bot className="w-4 h-4 mr-2" />
                                使用模型
                            </Button>
                        </Link>
                        <form
                            action={async () => {
                                "use server";
                                await signOut({ redirectTo: "/" });
                            }}
                        >
                            <Button type="submit" variant="ghost" className="text-slate-400 hover:text-red-400">
                                <LogOut className="w-4 h-4 mr-2" />
                                退出
                            </Button>
                        </form>
                    </div>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-8">
                {/* 用户信息卡片 */}
                <Card className="mb-8 bg-gradient-to-r from-purple-900/30 to-blue-900/30 border-purple-500/20">
                    <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-2xl font-bold text-white">
                                    {user.username?.[0] || user.phone.slice(-2)}
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-white">
                                        {user.username || `用户${user.phone.slice(-4)}`}
                                    </h1>
                                    <p className="text-slate-400">{user.phone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2")}</p>
                                    <Badge className={`mt-2 ${memberInfo.color}`}>
                                        <Crown className="w-3 h-3 mr-1" />
                                        {memberInfo.name}
                                    </Badge>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Link href="/pricing">
                                    <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                                        <CreditCard className="w-4 h-4 mr-2" />
                                        充值
                                    </Button>
                                </Link>
                                <Link href="/dashboard/settings">
                                    <Button variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800">
                                        <Settings className="w-4 h-4 mr-2" />
                                        设置
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* 统计卡片 - 2列布局 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* 账户余额 */}
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">账户余额</p>
                                    <p className="text-3xl font-bold text-white">{formatPoints(user.balance)}</p>
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                                    <Wallet className="w-6 h-6 text-green-400" />
                                </div>
                            </div>
                            <Separator className="bg-slate-800 my-3" />
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-400 flex items-center gap-1">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                        永久余额
                                    </span>
                                    <span className="text-sm font-medium text-emerald-400">{formatPoints(user.permanentBalance)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-400 flex items-center gap-1">
                                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                        时效余额
                                        {(() => {
                                            if (user.memberBalanceExpiry && user.memberBalance > 0) {
                                                const now = new Date()
                                                const expiry = new Date(user.memberBalanceExpiry)
                                                const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
                                                if (diffDays > 0) {
                                                    return (
                                                        <span className={`text-xs ml-1 ${diffDays <= 7 ? 'text-red-400' : 'text-amber-400'}`}>
                                                            ({diffDays}天后过期)
                                                        </span>
                                                    )
                                                } else {
                                                    return <span className="text-xs ml-1 text-red-400">(已过期)</span>
                                                }
                                            }
                                            return null
                                        })()}
                                    </span>
                                    <span className="text-sm font-medium text-amber-400">
                                        {formatPoints(
                                            user.memberBalanceExpiry && new Date(user.memberBalanceExpiry) > new Date()
                                                ? user.memberBalance
                                                : 0
                                        )}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 累计消费 + 使用次数 */}
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">累计消费</p>
                                    <p className="text-3xl font-bold text-white">{formatAmount(totalSpent)}</p>
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                                    <TrendingUp className="w-6 h-6 text-purple-400" />
                                </div>
                            </div>
                            <Separator className="bg-slate-800 my-3" />
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-slate-400 flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                    AI 模型使用次数
                                </span>
                                <span className="text-sm font-medium text-blue-400">{totalCalls} 次</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* 最近交易和调用记录 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* 最近交易 */}
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-white">最近交易</CardTitle>
                                <CardDescription>您的账户交易记录</CardDescription>
                            </div>
                            <Link href="/dashboard/transactions">
                                <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
                                    查看全部
                                    <ArrowUpRight className="w-4 h-4 ml-1" />
                                </Button>
                            </Link>
                        </CardHeader>
                        <CardContent>
                            {user.transactions.length > 0 ? (
                                <div className="space-y-4">
                                    {user.transactions.map((tx) => (
                                        <div key={tx.id} className="flex items-center justify-between py-2">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${tx.type === "recharge"
                                                        ? "bg-green-500/20"
                                                        : tx.type === "subscribe"
                                                            ? "bg-purple-500/20"
                                                            : "bg-red-500/20"
                                                        }`}
                                                >
                                                    <History
                                                        className={`w-4 h-4 ${tx.type === "recharge"
                                                            ? "text-green-400"
                                                            : tx.type === "subscribe"
                                                                ? "text-purple-400"
                                                                : "text-red-400"
                                                            }`}
                                                    />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-white">{tx.description}</p>
                                                    <p className="text-xs text-slate-500">{formatDate(tx.createdAt)}</p>
                                                </div>
                                            </div>
                                            <span
                                                className={`font-semibold ${tx.type === "recharge" || tx.type === "subscribe"
                                                    ? "text-green-400"
                                                    : "text-red-400"
                                                    }`}
                                            >
                                                {tx.type === "consume" ? "-" : "+"}
                                                {tx.points} 点
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-slate-500">
                                    <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                    <p>暂无交易记录</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* 最近调用 */}
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-white">最近调用</CardTitle>
                                <CardDescription>API 调用记录</CardDescription>
                            </div>
                            <Link href="/dashboard/calls">
                                <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
                                    查看全部
                                    <ArrowUpRight className="w-4 h-4 ml-1" />
                                </Button>
                            </Link>
                        </CardHeader>
                        <CardContent>
                            {user.apiCalls.length > 0 ? (
                                <div className="space-y-4">
                                    {user.apiCalls.map((call) => (
                                        <div key={call.id} className="flex items-center justify-between py-2">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                                    <Bot className="w-4 h-4 text-blue-400" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-white">{call.model.name}</p>
                                                    <p className="text-xs text-slate-500">{formatDate(call.createdAt)}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <Badge
                                                    className={
                                                        call.status === "success"
                                                            ? "bg-green-500/20 text-green-400"
                                                            : "bg-red-500/20 text-red-400"
                                                    }
                                                >
                                                    {call.status === "success" ? "成功" : "失败"}
                                                </Badge>
                                                <p className="text-xs text-slate-500 mt-1">-{call.cost} 点</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-slate-500">
                                    <Bot className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                    <p>还未调用过任何模型</p>
                                    <Link href="/models">
                                        <Button size="sm" className="mt-4 bg-purple-600 hover:bg-purple-700">
                                            立即体验
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* 生成历史 - 表格样式 */}
                <div className="mt-6">
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-white">生成历史</CardTitle>
                                <CardDescription>最近生成的内容</CardDescription>
                            </div>
                            <Link href="/dashboard/history">
                                <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
                                    查看全部
                                    <ArrowUpRight className="w-4 h-4 ml-1" />
                                </Button>
                            </Link>
                        </CardHeader>
                        <CardContent>
                            {historyLogs.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="border-b border-slate-800">
                                            <tr>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">模型</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">状态</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">内容</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">创建时间</th>
                                                <th className="text-right py-3 px-4 text-sm font-medium text-slate-400">操作</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {historyLogs.map((log) => (
                                                <tr key={log.id} className="border-b border-slate-800 hover:bg-slate-800/50">
                                                    <td className="py-3 px-4">
                                                        <span className="text-sm text-white">{log.model.name}</span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <Badge
                                                            className="bg-green-500/20 text-green-400"
                                                            variant="outline"
                                                        >
                                                            {log.resultType === 'image' ? '图片' : '视频'}
                                                        </Badge>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        {log.resultUrl && (
                                                            <a
                                                                href={log.resultUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="block"
                                                            >
                                                                {log.resultType === 'image' ? (
                                                                    <img
                                                                        src={log.resultUrl}
                                                                        alt="Generated"
                                                                        className="w-16 h-16 object-cover rounded border border-slate-700"
                                                                    />
                                                                ) : (
                                                                    <div className="relative w-16 h-16">
                                                                        <img
                                                                            src={log.thumbnail || log.resultUrl}
                                                                            alt="Video"
                                                                            className="w-full h-full object-cover rounded border border-slate-700"
                                                                        />
                                                                        <div className="absolute inset-0 flex items-center justify-center">
                                                                            <Video className="w-6 h-6 text-white opacity-80" />
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </a>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-sm text-slate-400">
                                                        {formatDate(log.createdAt)}
                                                    </td>
                                                    <td className="py-3 px-4 text-right">
                                                        {log.resultUrl && (
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="text-purple-400 border-purple-500/30 hover:bg-purple-500/10"
                                                                asChild
                                                            >
                                                                <a href={log.resultUrl} download target="_blank" rel="noopener noreferrer">
                                                                    <Download className="w-4 h-4" />
                                                                </a>
                                                            </Button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12 text-slate-500">
                                    <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                    <p>暂无生成记录</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
