"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Check, Zap, Crown, Star, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import React from "react";

interface PackageItem {
    id: string;
    name: string;
    type: string;
    price: number;
    points: number | null;
    duration: number | null;
    benefits: string | null;
    isActive: boolean;
}

export default function CheckoutPage({
    params,
}: {
    params: Promise<{ packageId: string }>;
}) {
    const router = useRouter();
    const { data: session, update } = useSession();
    const [loading, setLoading] = useState(false);
    const [purchased, setPurchased] = useState(false);
    const [packageId, setPackageId] = useState<string | null>(null);
    const [pkg, setPkg] = useState<PackageItem | null>(null);
    const [fetchingPkg, setFetchingPkg] = useState(true);

    // 获取 packageId
    useEffect(() => {
        params.then((p) => setPackageId(p.packageId));
    }, [params]);

    // 从数据库获取套餐信息
    useEffect(() => {
        if (!packageId) return;

        const fetchPackage = async () => {
            try {
                const res = await fetch(`/api/packages/${packageId}`);
                if (res.ok) {
                    const data = await res.json();
                    setPkg(data.package);
                }
            } catch (error) {
                console.error("获取套餐失败:", error);
            } finally {
                setFetchingPkg(false);
            }
        };

        fetchPackage();
    }, [packageId]);

    // 解析权益
    const parseFeatures = (): string[] => {
        if (!pkg) return [];
        if (pkg.benefits) {
            try {
                return JSON.parse(pkg.benefits);
            } catch {
                return pkg.benefits.split(",").map(s => s.trim());
            }
        }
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

    const handlePurchase = async () => {
        if (!session) {
            toast.error("请先登录");
            router.push("/login");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/purchase", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ packageId }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success(data.message);
                setPurchased(true);
                // 刷新 session
                await update();
            } else {
                toast.error(data.error);
            }
        } catch {
            toast.error("购买失败，请稍后重试");
        } finally {
            setLoading(false);
        }
    };

    if (fetchingPkg) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
            </div>
        );
    }

    if (!pkg) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
                <Card className="bg-slate-900/50 border-slate-800 p-8 text-center">
                    <p className="text-slate-400 mb-4">套餐不存在</p>
                    <Link href="/pricing">
                        <Button variant="outline" className="border-slate-700">
                            返回套餐列表
                        </Button>
                    </Link>
                </Card>
            </div>
        );
    }

    const features = parseFeatures();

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

                    <Link href="/pricing">
                        <Button variant="ghost" className="text-slate-300 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            返回
                        </Button>
                    </Link>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-16 max-w-lg">
                {purchased ? (
                    // 购买成功
                    <Card className="bg-slate-900/50 border-slate-800 text-center">
                        <CardContent className="p-12">
                            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                                <Check className="w-10 h-10 text-green-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">购买成功！</h2>
                            <p className="text-slate-400 mb-8">
                                {pkg.name}已成功开通，点数已到账
                            </p>
                            <div className="flex gap-4 justify-center">
                                <Link href="/dashboard">
                                    <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                                        进入控制台
                                    </Button>
                                </Link>
                                <Link href="/models">
                                    <Button variant="outline" className="border-slate-700 text-slate-300">
                                        立即使用
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    // 确认购买
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader className="text-center">
                            <CardTitle className="text-2xl text-white">确认购买</CardTitle>
                            <CardDescription>请确认您的订单信息</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* 套餐信息 */}
                            <div className="p-6 rounded-lg bg-slate-800/50 border border-slate-700">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                                            {pkg.type === "monthly" ? (
                                                <Crown className="w-6 h-6 text-white" />
                                            ) : (
                                                <Zap className="w-6 h-6 text-white" />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-white">{pkg.name}</h3>
                                            <p className="text-sm text-slate-400">
                                                {pkg.type === "points" ? "点数充值" : "会员订阅"}
                                            </p>
                                        </div>
                                    </div>
                                    {pkg.type === "monthly" && (
                                        <Badge className="bg-purple-500/20 text-purple-400">
                                            <Star className="w-3 h-3 mr-1" />
                                            会员
                                        </Badge>
                                    )}
                                </div>

                                <ul className="space-y-2 mb-4">
                                    {features.map((feature, i) => (
                                        <li key={i} className="flex items-center gap-2 text-slate-300">
                                            <Check className="w-4 h-4 text-green-400" />
                                            <span className="text-sm">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* 价格明细 */}
                            <div className="p-4 rounded-lg bg-slate-800/30">
                                <div className="flex justify-between text-slate-400 mb-2">
                                    <span>商品金额</span>
                                    <span>¥{pkg.price}</span>
                                </div>
                                <div className="flex justify-between text-slate-400 mb-2">
                                    <span>优惠</span>
                                    <span className="text-green-400">-¥0</span>
                                </div>
                                <div className="border-t border-slate-700 my-3" />
                                <div className="flex justify-between text-white font-semibold text-lg">
                                    <span>应付金额</span>
                                    <span className="text-purple-400">¥{pkg.price}</span>
                                </div>
                            </div>

                            {/* 模拟支付提示 */}
                            <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                                <p className="text-sm text-yellow-400 text-center">
                                    🔔 当前为模拟支付，点击确认即可完成购买
                                </p>
                            </div>

                            {/* 确认按钮 */}
                            <Button
                                onClick={handlePurchase}
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 py-6 text-lg"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        处理中...
                                    </>
                                ) : (
                                    <>
                                        确认支付 ¥{pkg.price}
                                        <ArrowRight className="w-5 h-5 ml-2" />
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
