import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/helpers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Image as ImageIcon, Video, ArrowLeft } from "lucide-react";

export default async function HistoryPage() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    // 获取用户的所有成功生成记录
    const historyLogs = await prisma.apiCallLog.findMany({
        where: {
            userId: session.user.id,
            status: 'success',
            resultUrl: { not: null } // 只显示有结果的记录
        },
        include: {
            model: true
        },
        orderBy: {
            createdAt: 'desc'
        },
        take: 50 // 限制最多显示50条
    });

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
            {/* 顶部导航 */}
            <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/dashboard" className="flex items-center gap-2 text-slate-300 hover:text-white">
                        <ArrowLeft className="w-5 h-5" />
                        返回个人中心
                    </Link>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-8">
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader>
                        <CardTitle className="text-white text-2xl">生成历史</CardTitle>
                        <CardDescription>查看您使用 AI 模型生成的所有内容</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {historyLogs.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {historyLogs.map((log) => (
                                    <div
                                        key={log.id}
                                        className="bg-slate-800/50 border border-slate-700 rounded-lg overflow-hidden hover:border-purple-500/50 transition-all"
                                    >
                                        {/* 预览区域 */}
                                        <div className="relative aspect-square bg-slate-900 flex items-center justify-center">
                                            {log.resultType === 'image' && log.resultUrl ? (
                                                <img
                                                    src={log.resultUrl}
                                                    alt="Generated content"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : log.resultType === 'video' && (log.thumbnail || log.resultUrl) ? (
                                                <div className="relative w-full h-full">
                                                    <video
                                                        src={log.resultUrl || undefined}
                                                        poster={log.thumbnail || undefined}
                                                        className="w-full h-full object-cover"
                                                        preload="metadata"
                                                    />
                                                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                                        <Video className="w-12 h-12 text-white opacity-80" />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="text-slate-600">
                                                    {log.resultType === 'image' ? (
                                                        <ImageIcon className="w-16 h-16" />
                                                    ) : (
                                                        <Video className="w-16 h-16" />
                                                    )}
                                                </div>
                                            )}

                                            {/* 类型标签 */}
                                            <Badge
                                                className="absolute top-2 left-2"
                                                variant={log.resultType === 'image' ? 'default' : 'secondary'}
                                            >
                                                {log.resultType === 'image' ? '图片' : '视频'}
                                            </Badge>
                                        </div>

                                        {/* 信息区域 */}
                                        <div className="p-4 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-white truncate">
                                                    {log.model.name}
                                                </span>
                                                <span className="text-xs text-purple-400">
                                                    -{log.cost} 点
                                                </span>
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                {formatDate(log.createdAt)}
                                            </div>

                                            {/* 下载按钮 */}
                                            {log.resultUrl && (
                                                <Button
                                                    size="sm"
                                                    className="w-full bg-purple-600 hover:bg-purple-700"
                                                    asChild
                                                >
                                                    <a
                                                        href={log.resultUrl}
                                                        download
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <Download className="w-4 h-4 mr-2" />
                                                        下载
                                                    </a>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 text-slate-500">
                                <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                <p className="text-lg mb-2">还没有生成记录</p>
                                <p className="text-sm mb-4">开始使用 AI 模型生成内容吧</p>
                                <Link href="/models">
                                    <Button className="bg-purple-600 hover:bg-purple-700">
                                        去使用模型
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
