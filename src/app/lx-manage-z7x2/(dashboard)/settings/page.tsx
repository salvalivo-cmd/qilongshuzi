"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
    ShieldCheck,
    ArrowLeft,
    Lock,
    Eye,
    EyeOff,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Sparkles,
    Settings,
    Coins,
    ToggleLeft
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export default function SettingsPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [configLoading, setConfigLoading] = useState(false)
    const [showPasswords, setShowPasswords] = useState(false)

    // Password Form
    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    })

    // System Config Form
    const [config, setConfig] = useState({
        registration_bonus: "0",
        enable_invitation_code: true
    })

    useEffect(() => {
        fetchConfig()
    }, [])

    const fetchConfig = async () => {
        try {
            const res = await fetch("/api/admin/settings")
            if (res.ok) {
                const data = await res.json()
                setConfig({
                    registration_bonus: data.registration_bonus || "0",
                    enable_invitation_code: data.enable_invitation_code !== "false"
                })
            }
        } catch (e) {
            toast.error("加载系统配置失败")
        }
    }

    const handleConfigSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setConfigLoading(true)
        try {
            const res = await fetch("/api/admin/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    registration_bonus: parseInt(config.registration_bonus),
                    enable_invitation_code: config.enable_invitation_code
                })
            })
            if (res.ok) {
                toast.success("系统配置已更新")
            } else {
                toast.error("更新失败")
            }
        } catch {
            toast.error("网络请求失败")
        } finally {
            setConfigLoading(false)
        }
    }

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (formData.newPassword !== formData.confirmPassword) {
            toast.error("两次输入的新密码不一致")
            return
        }
        if (formData.newPassword.length < 6) {
            toast.error("新密码长度不能少于 6 位")
            return
        }

        setLoading(true)
        try {
            const res = await fetch("/api/lx-manage-z7x2/change-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    currentPassword: formData.currentPassword,
                    newPassword: formData.newPassword
                })
            })

            const data = await res.json()

            if (res.ok) {
                toast.success("密码修改成功，请重新登录")
                setTimeout(() => {
                    router.push("/lx-manage-z7x2/login")
                }, 2000)
            } else {
                toast.error(data.error || "修改失败")
            }
        } catch (error) {
            toast.error("网络请求失败")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">系统设置</h1>
                    <p className="text-slate-400">管理平台全局参数与安全设置</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 1. System Configuration */}
                <Card className="bg-slate-900/50 border-slate-800 h-fit">
                    <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                            <Settings className="w-5 h-5 text-blue-400" />
                            注册与奖励配置
                        </CardTitle>
                        <CardDescription className="text-slate-500">
                            配置新用户注册流程与初始奖励
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleConfigSubmit} className="space-y-6">
                            {/* Invitation Code Toggle */}
                            <div className="flex items-center justify-between p-4 rounded-lg border border-slate-800 bg-slate-950/30">
                                <div className="space-y-0.5">
                                    <Label className="text-base text-slate-200">强制邀请码注册</Label>
                                    <p className="text-sm text-slate-500">
                                        开启后，新用户注册必须输入有效的邀请码
                                    </p>
                                </div>
                                <Switch
                                    checked={config.enable_invitation_code}
                                    onCheckedChange={(checked: boolean) => setConfig({ ...config, enable_invitation_code: checked })}
                                />
                            </div>

                            {/* Registration Bonus */}
                            <div className="space-y-2">
                                <Label className="text-slate-200 flex items-center gap-2">
                                    <Coins className="w-4 h-4 text-yellow-500" />
                                    新用户注册赠送点数
                                </Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={config.registration_bonus}
                                    onChange={(e) => setConfig({ ...config, registration_bonus: e.target.value })}
                                    className="bg-slate-950/50 border-slate-800 text-white"
                                />
                                <p className="text-xs text-slate-500">
                                    用户注册成功后自动发放的永久点数
                                </p>
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700"
                                disabled={configLoading}
                            >
                                {configLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                保存系统配置
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* 2. Security Settings */}
                <Card className="bg-slate-900/50 border-slate-800 h-fit">
                    <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-purple-400" />
                            管理员安全
                        </CardTitle>
                        <CardDescription className="text-slate-500">
                            修改当前登录管理员的密码
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handlePasswordSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">当前密码</label>
                                <div className="relative group">
                                    <Input
                                        type={showPasswords ? "text" : "password"}
                                        placeholder="请输入旧密码"
                                        className="bg-slate-950/50 border-slate-800 text-white pl-10 focus:ring-purple-500/50"
                                        value={formData.currentPassword}
                                        onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                                        required
                                    />
                                    <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500 group-focus-within:text-purple-400 transition-colors" />
                                </div>
                            </div>

                            <div className="space-y-4 pt-2 border-t border-slate-800/50">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300">新密码</label>
                                    <div className="relative group">
                                        <Input
                                            type={showPasswords ? "text" : "password"}
                                            placeholder="设置 6 位以上新密码"
                                            className="bg-slate-950/50 border-slate-800 text-white pl-10 focus:ring-purple-500/50"
                                            value={formData.newPassword}
                                            onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                                            required
                                        />
                                        <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500 group-focus-within:text-purple-400 transition-colors" />
                                        <button
                                            type="button"
                                            onClick={() => setShowPasswords(!showPasswords)}
                                            className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition-colors"
                                        >
                                            {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300">确认新密码</label>
                                    <div className="relative group">
                                        <Input
                                            type={showPasswords ? "text" : "password"}
                                            placeholder="请再次输入新密码"
                                            className="bg-slate-950/50 border-slate-800 text-white pl-10 focus:ring-purple-500/50"
                                            value={formData.confirmPassword}
                                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                            required
                                        />
                                        <CheckCircle2 className="absolute left-3 top-2.5 w-4 h-4 text-slate-500 group-focus-within:text-purple-400 transition-colors" />
                                    </div>
                                </div>
                            </div>

                            <Button
                                className="w-full bg-purple-600 hover:bg-purple-700"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        保存中...
                                    </>
                                ) : (
                                    "更新密码"
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
