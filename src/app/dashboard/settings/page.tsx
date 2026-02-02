"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
    User,
    ArrowLeft,
    Lock,
    Eye,
    EyeOff,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Sparkles,
    Shield
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

export default function UserSettingsPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [showPasswords, setShowPasswords] = useState(false)

    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    })

    const handleSubmit = async (e: React.FormEvent) => {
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
            const res = await fetch("/api/user/change-password", {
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
                    router.push("/login")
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
        <div className="min-h-screen bg-slate-950 flex flex-col">
            {/* 顶部导航 */}
            <nav className="bg-slate-950/50 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/dashboard" className="flex items-center gap-2 group">
                        <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                                <Sparkles className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                                奇龙数字
                            </span>
                        </div>
                    </Link>
                </div>
            </nav>

            <main className="flex-1 container mx-auto px-4 py-12 flex flex-col items-center">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center space-y-2">
                        <div className="inline-flex w-16 h-16 rounded-2xl bg-blue-500/10 items-center justify-center mb-4">
                            <User className="w-8 h-8 text-blue-400" />
                        </div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">个人设置</h1>
                        <p className="text-slate-400">管理您的账户安全</p>
                    </div>

                    <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                        <CardHeader>
                            <CardTitle className="text-white flex items-center gap-2">
                                <Shield className="w-5 h-5 text-blue-400" />
                                修改登录密码
                            </CardTitle>
                            <CardDescription className="text-slate-500">
                                为了您的账户安全，建议定期更换密码
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300">当前密码</label>
                                    <div className="relative group">
                                        <Input
                                            type={showPasswords ? "text" : "password"}
                                            placeholder="请输入旧密码"
                                            className="bg-slate-950/50 border-slate-800 text-white pl-10 focus:ring-blue-500/50"
                                            value={formData.currentPassword}
                                            onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                                            required
                                        />
                                        <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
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

                                <div className="bg-purple-500/5 border border-purple-500/10 rounded-lg p-3 flex gap-3 text-xs text-purple-400/80">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <p>密码修改成功后，您需要重新登录奇龙数字平台。</p>
                                </div>

                                <Button
                                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold py-6 shadow-lg shadow-blue-500/20"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            正在保存更新...
                                        </>
                                    ) : (
                                        "更新我的密码"
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
