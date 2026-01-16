"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Phone, Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function RegisterPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [codeSending, setCodeSending] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [formData, setFormData] = useState({
        phone: "",
        code: "",
        username: "",
        password: "",
        confirmPassword: "",
    });

    // 发送验证码
    const sendCode = async () => {
        if (!formData.phone || !/^1[3-9]\d{9}$/.test(formData.phone)) {
            toast.error("请输入正确的手机号");
            return;
        }

        setCodeSending(true);
        try {
            const res = await fetch("/api/send-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: formData.phone }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("验证码已发送");
                // 开发环境显示验证码
                if (data.code) {
                    toast.info(`测试验证码: ${data.code}`);
                    setFormData(prev => ({ ...prev, code: data.code }));
                }
                // 开始倒计时
                setCountdown(60);
                const timer = setInterval(() => {
                    setCountdown(prev => {
                        if (prev <= 1) {
                            clearInterval(timer);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
            } else {
                toast.error(data.error);
            }
        } catch {
            toast.error("发送失败，请稍后重试");
        } finally {
            setCodeSending(false);
        }
    };

    // 提交注册
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error("两次密码输入不一致");
            return;
        }

        if (formData.password.length < 6) {
            toast.error("密码长度至少6位");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    phone: formData.phone,
                    code: formData.code,
                    username: formData.username,
                    password: formData.password,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success(data.message);
                // 自动登录并跳转到控制台
                const signInResult = await signIn("credentials", {
                    phone: formData.phone,
                    password: formData.password,
                    redirect: false,
                });
                if (signInResult?.ok) {
                    router.push("/dashboard");
                } else {
                    router.push("/login");
                }
            } else {
                toast.error(data.error);
            }
        } catch {
            toast.error("注册失败，请稍后重试");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* 背景装饰 */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/30 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/30 rounded-full blur-3xl" />
            </div>

            <Card className="w-full max-w-md relative z-10 bg-slate-900/80 border-slate-700 backdrop-blur-xl">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mb-2">
                        <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                        加入灵犀智汇
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                        开启您的 AI 智能之旅
                    </CardDescription>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        {/* 手机号 */}
                        <div className="space-y-2">
                            <Label htmlFor="phone" className="text-slate-300">手机号</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="请输入手机号"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-purple-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* 验证码 */}
                        <div className="space-y-2">
                            <Label htmlFor="code" className="text-slate-300">验证码</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="code"
                                    type="text"
                                    placeholder="请输入验证码"
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                    className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-purple-500"
                                    required
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={sendCode}
                                    disabled={codeSending || countdown > 0}
                                    className="shrink-0 border-purple-500 text-purple-400 hover:bg-purple-500/20"
                                >
                                    {codeSending ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : countdown > 0 ? (
                                        `${countdown}s`
                                    ) : (
                                        "获取验证码"
                                    )}
                                </Button>
                            </div>
                        </div>

                        {/* 用户名 */}
                        <div className="space-y-2">
                            <Label htmlFor="username" className="text-slate-300">用户名 (选填)</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <Input
                                    id="username"
                                    type="text"
                                    placeholder="给自己取个名字"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-purple-500"
                                />
                            </div>
                        </div>

                        {/* 密码 */}
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-slate-300">密码</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="请设置密码 (至少6位)"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-purple-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* 确认密码 */}
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword" className="text-slate-300">确认密码</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="请再次输入密码"
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-purple-500"
                                    required
                                />
                            </div>
                        </div>
                    </CardContent>

                    <CardFooter className="flex flex-col gap-4">
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-5"
                        >
                            {loading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    立即注册
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </>
                            )}
                        </Button>

                        <p className="text-sm text-slate-400 text-center">
                            已有账号？{" "}
                            <Link href="/login" className="text-purple-400 hover:text-purple-300 underline">
                                立即登录
                            </Link>
                        </p>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
