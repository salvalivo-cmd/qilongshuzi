import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Users,
    Brain,
    Activity,
    AlertTriangle,
    ArrowUp,
    DollarSign
} from "lucide-react";

export default async function AdminDashboardPage() {
    const session = await auth();

    // Simplified Stats Fetch to prevent crash
    const userCount = await prisma.user.count();
    const modelCount = await prisma.aIModel.count();

    // For 'todayUsers', we will try a simpler query or separate it if it fails
    // Using a raw date object sometimes causes issues in edge functions, but node should be fine.
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayUsers = await prisma.user.count({
        where: {
            createdAt: {
                gte: today
            }
        }
    });

    // Mock Data for "System Health" visualization
    const systemHealth = 98;

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
                    系统监控台
                </h1>
                <p className="text-slate-400">
                    实时监控平台运行状态。
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

                {/* 1. Total Users */}
                <Card className="bg-slate-900/50 border-red-900/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">总用户数</CardTitle>
                        <Users className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">{userCount}</div>
                        <p className="text-xs text-slate-500 mt-1 flex items-center">
                            <ArrowUp className="w-3 h-3 mr-1 text-green-500" />
                            今日 +{todayUsers}
                        </p>
                    </CardContent>
                </Card>

                {/* 2. Active Models */}
                <Card className="bg-slate-900/50 border-red-900/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">上架模型</CardTitle>
                        <Brain className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">{modelCount}</div>
                        <p className="text-xs text-slate-500 mt-1">
                            运行中
                        </p>
                    </CardContent>
                </Card>

                {/* 3. Revenue (Mock) */}
                <Card className="bg-slate-900/50 border-red-900/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">今日消耗 (估算)</CardTitle>
                        <DollarSign className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">¥ 1,240.50</div>
                        <p className="text-xs text-slate-500 mt-1">
                            +12% 较昨日
                        </p>
                    </CardContent>
                </Card>

                {/* 4. System Health */}
                <Card className="bg-slate-900/50 border-red-900/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">系统健康度</CardTitle>
                        <Activity className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">{systemHealth}%</div>
                        <div className="mt-2 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 w-[98%]"></div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Alert / Logs Area */}
            <div className="border border-red-900/20 bg-red-950/5 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
                    系统日志
                </h3>
                <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-black/20 rounded border border-red-900/10">
                        <span className="text-red-400 text-sm">[System] 数据库连接池初始化完成</span>
                        <span className="text-slate-500 text-xs">Now</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
