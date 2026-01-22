"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    Sparkles,
    ArrowLeft,
    Key,
    Save,
    Loader2,
    Eye,
    EyeOff,
    CheckCircle,
    AlertCircle,
    ExternalLink,
} from "lucide-react";

interface ApiKeySetting {
    key: string;
    value: string;
    label: string;
    hasValue: boolean;
}

export default function AdminApiKeysPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showKey, setShowKey] = useState(false);

    // API Key 设置
    const [wavespeedApiKey, setWavespeedApiKey] = useState("");
    const [hasExistingKey, setHasExistingKey] = useState(false);

    useEffect(() => {
        checkAuth();
        fetchSettings();
    }, []);

    const checkAuth = async () => {
        try {
            const res = await fetch("/api/auth/check-admin");
            if (!res.ok) {
                router.push("/lx-manage-z7x2/login");
            }
        } catch {
            router.push("/lx-manage-z7x2/login");
        }
    };

    const fetchSettings = async () => {
        try {
            const res = await fetch("/api/lx-manage-z7x2/settings");
            if (res.ok) {
                const data = await res.json();
                const wavespeedKey = data.settings.find((s: ApiKeySetting) => s.key === "wavespeed_api_key");
                if (wavespeedKey) {
                    setHasExistingKey(wavespeedKey.hasValue);
                    // 不显示实际值，只显示掩码
                }
            }
        } catch (error) {
            console.error("获取设置失败:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!wavespeedApiKey.trim()) {
            toast.error("请输入 API Key");
            return;
        }

        setSaving(true);
        try {
            const res = await fetch("/api/lx-manage-z7x2/settings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    key: "wavespeed_api_key",
                    value: wavespeedApiKey,
                    label: "WaveSpeed API Key",
                    encrypted: true,
                }),
            });

            if (res.ok) {
                toast.success("API Key 保存成功");
                setHasExistingKey(true);
                setWavespeedApiKey("");
            } else {
                const data = await res.json();
                toast.error(data.error || "保存失败");
            }
        } catch {
            toast.error("保存失败");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
            {/* 顶部导航 */}
            <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/lx-manage-z7x2" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                                <Sparkles className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                                管理后台
                            </span>
                        </Link>
                        <span className="text-slate-600">/</span>
                        <span className="text-slate-400">API Key 管理</span>
                    </div>
                    <Link href="/lx-manage-z7x2">
                        <Button variant="ghost" className="text-slate-400 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            返回
                        </Button>
                    </Link>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-8">
                <div className="max-w-2xl mx-auto">
                    {/* 页面标题 */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-white mb-2">API Key 管理</h1>
                        <p className="text-slate-400">配置第三方 AI 服务 API 密钥</p>
                    </div>

                    {/* WaveSpeed API Key 设置 */}
                    <Card className="bg-slate-900/50 border-slate-800 mb-6">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                                        <Key className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-white">WaveSpeed API Key</CardTitle>
                                        <CardDescription>用于调用 WaveSpeed AI 模型服务</CardDescription>
                                    </div>
                                </div>
                                <Badge className={hasExistingKey ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}>
                                    {hasExistingKey ? (
                                        <>
                                            <CheckCircle className="w-3 h-3 mr-1" />
                                            已配置
                                        </>
                                    ) : (
                                        <>
                                            <AlertCircle className="w-3 h-3 mr-1" />
                                            未配置
                                        </>
                                    )}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                                <p className="text-sm text-slate-300 mb-3">
                                    WaveSpeed API 用于接入各类 AI 模型。获取 API Key：
                                </p>
                                <a
                                    href="https://wavespeed.ai/accesskey"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center text-sm text-cyan-400 hover:text-cyan-300"
                                >
                                    访问 wavespeed.ai/accesskey 获取密钥
                                    <ExternalLink className="w-3 h-3 ml-1" />
                                </a>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-300">
                                    {hasExistingKey ? "更新 API Key" : "输入 API Key"}
                                </Label>
                                <div className="relative">
                                    <Input
                                        type={showKey ? "text" : "password"}
                                        value={wavespeedApiKey}
                                        onChange={(e) => setWavespeedApiKey(e.target.value)}
                                        className="pr-10 bg-slate-800 border-slate-700 text-white font-mono"
                                        placeholder={hasExistingKey ? "输入新的 API Key 以更新" : "sk-xxxxxxxxxxxxxxxx"}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowKey(!showKey)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                                    >
                                        {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                <p className="text-xs text-slate-500">
                                    API Key 将被安全存储，不会以明文形式显示
                                </p>
                            </div>

                            <Button
                                onClick={handleSave}
                                disabled={saving || !wavespeedApiKey.trim()}
                                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                            >
                                {saving ? (
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4 mr-2" />
                                )}
                                {hasExistingKey ? "更新 API Key" : "保存 API Key"}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* 使用说明 */}
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader>
                            <CardTitle className="text-white text-lg">使用说明</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm text-slate-400">
                            <p>1. 配置 API Key 后，系统调用 AI 模型时会自动使用此密钥进行认证。</p>
                            <p>2. 请确保您的 WaveSpeed 账户已充值，否则 API 调用将失败。</p>
                            <p>3. 如需更换 API Key，直接输入新的密钥并保存即可。</p>
                            <p>4. API Key 属于敏感信息，请勿泄露给他人。</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
