import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Check, Zap, Crown, Star, ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
    const session = await auth();

    // 从数据库获取所有已启用的套餐
    const packages = await prisma.package.findMany({
        where: { isActive: true },
        orderBy: { price: "asc" },
    });

    // 解析套餐权益
    const parseFeatures = (benefits: string | null, pkg: typeof packages[0]): string[] => {
        if (benefits) {
            try {
                return JSON.parse(benefits);
            } catch {
                // 如果不是 JSON 格式，按逗号分割
                return benefits.split(",").map(s => s.trim());
            }
        }
        // 默认权益
        const features = [];
        if (pkg.points) features.push(`${pkg.points} 点额度`);
        features.push("支持所有模型");
        if (pkg.type === "points") {
            features.push("永久有效");
        } else if (pkg.duration) {
            features.push(`${pkg.duration} 天有效期`);
        }
        return features;
    };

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

                    <div className="flex items-center gap-4">
                        {session ? (
                            <Link href="/dashboard">
                                <Button variant="ghost" className="text-slate-300 hover:text-white">
                                    个人中心
                                </Button>
                            </Link>
                        ) : (
                            <Link href="/login">
                                <Button variant="ghost" className="text-slate-300 hover:text-white">
                                    登录
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-16">
                {/* 标题 */}
                <div className="text-center mb-16">
                    <Badge className="mb-4 bg-purple-500/20 text-purple-300 border-purple-500/30">
                        <Crown className="w-3 h-3 mr-1" />
                        灵活计费
                    </Badge>
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                            选择适合您的套餐
                        </span>
                    </h1>
                    <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                        按需充值或包月订阅，灵活选择最适合您的方式
                    </p>
                </div>

                {/* 套餐卡片 */}
                {packages.length === 0 ? (
                    <div className="text-center py-16 text-slate-400">
                        <p className="text-lg">暂无可用套餐</p>
                        <p className="text-sm mt-2">请稍后再来查看</p>
                    </div>
                ) : (
                    <div className={`grid grid-cols-1 md:grid-cols-2 ${packages.length >= 4 ? "lg:grid-cols-4" : packages.length === 3 ? "lg:grid-cols-3" : ""} gap-6 max-w-6xl mx-auto`}>
                        {packages.map((pkg, index) => {
                            const features = parseFeatures(pkg.benefits, pkg);
                            const isPopular = index === 1 && packages.length > 1; // 第二个套餐标为热门

                            return (
                                <Card
                                    key={pkg.id}
                                    className={`relative bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-all ${isPopular ? "ring-2 ring-purple-500 scale-105" : ""
                                        }`}
                                >
                                    {isPopular && (
                                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                            <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                                                <Star className="w-3 h-3 mr-1" />
                                                最受欢迎
                                            </Badge>
                                        </div>
                                    )}

                                    <CardHeader className="text-center pt-8">
                                        <CardTitle className="text-white text-xl">{pkg.name}</CardTitle>
                                        <CardDescription className="text-slate-400">
                                            {pkg.type === "points" ? "点数充值" : "会员订阅"}
                                        </CardDescription>
                                    </CardHeader>

                                    <CardContent className="text-center">
                                        <div className="mb-6">
                                            <span className="text-4xl font-bold text-white">¥{pkg.price}</span>
                                            {pkg.type === "monthly" && (
                                                <span className="text-slate-400">/月</span>
                                            )}
                                        </div>

                                        {pkg.type === "points" && pkg.points && (
                                            <div className="mb-6 flex items-center justify-center gap-2 text-purple-400">
                                                <Zap className="w-5 h-5" />
                                                <span className="text-2xl font-semibold">{pkg.points} 点</span>
                                            </div>
                                        )}

                                        <ul className="space-y-3 mb-8 text-left">
                                            {features.map((feature, i) => (
                                                <li key={i} className="flex items-center gap-2 text-slate-300">
                                                    <Check className="w-4 h-4 text-green-400 shrink-0" />
                                                    <span className="text-sm">{feature}</span>
                                                </li>
                                            ))}
                                        </ul>

                                        <Link href={session ? `/checkout/${pkg.id}` : "/register"}>
                                            <Button
                                                className={`w-full ${isPopular
                                                    ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                                                    : "bg-slate-800 hover:bg-slate-700"
                                                    }`}
                                            >
                                                {session ? "立即购买" : "注册购买"}
                                                <ArrowRight className="w-4 h-4 ml-2" />
                                            </Button>
                                        </Link>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}

                {/* 说明 */}
                <div className="mt-16 text-center text-slate-400 text-sm">
                    <p>充值点数永久有效，会员套餐内点数有效期30天</p>
                    <p className="mt-2">如有疑问，请联系客服</p>
                </div>
            </div>
        </div>
    );
}
