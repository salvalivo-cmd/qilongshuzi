"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sparkles,
    Users,
    Search,
    ShieldCheck,
    ArrowLeft,
    Ban,
    CheckCircle,
    MoreVertical,
    Loader2,
    Plus,
    Minus,
    Power,
    Zap,
} from "lucide-react";
import { toast } from "sonner";

interface User {
    id: string;
    phone: string;
    username: string | null;
    balance: number;
    role: string;
    memberLevel: number;
    status: number;
    createdAt: string;
    _count: { transactions: number; apiCalls: number };
}

export default function AdminUsersPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [query, setQuery] = useState(searchParams.get("q") || "");
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = 20;
    const totalPages = Math.ceil(totalCount / pageSize);

    // 操作弹窗状态
    const [actionUser, setActionUser] = useState<User | null>(null);
    const [actionType, setActionType] = useState<"addBalance" | "deductBalance" | null>(null);
    const [amount, setAmount] = useState("");
    const [reason, setReason] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, [searchParams]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const q = searchParams.get("q") || "";
            const p = searchParams.get("page") || "1";
            const res = await fetch(`/api/lx-manage-z7x2/users/list?q=${encodeURIComponent(q)}&page=${p}`);
            const data = await res.json();
            if (res.ok) {
                setUsers(data.users || []);
                setTotalCount(data.totalCount || 0);
            } else {
                toast.error(data.error);
                if (res.status === 403) router.push("/dashboard");
            }
        } catch {
            toast.error("获取数据失败");
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.push(`/lx-manage-z7x2/users?q=${encodeURIComponent(query)}`);
    };

    const handleAction = async (userId: string, action: string) => {
        setSaving(true);
        try {
            const res = await fetch("/api/lx-manage-z7x2/users", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId,
                    action,
                    amount: parseFloat(amount) || 0,
                    reason,
                }),
            });

            const data = await res.json();
            if (res.ok) {
                toast.success(data.message);
                fetchUsers();
                setActionUser(null);
                setActionType(null);
                setAmount("");
                setReason("");
            } else {
                toast.error(data.error);
            }
        } catch {
            toast.error("操作失败");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (user: User) => {
        const action = user.status === 1 ? "disable" : "enable";
        const confirm = window.confirm(
            user.status === 1 ? `确定停用账号 ${user.phone}？` : `确定启用账号 ${user.phone}？`
        );
        if (!confirm) return;
        await handleAction(user.id, action);
    };

    const openBalanceDialog = (user: User, type: "addBalance" | "deductBalance") => {
        setActionUser(user);
        setActionType(type);
        setAmount("");
        setReason("");
    };

    const formatPoints = (n: number) => `${n.toFixed(0)} 点`;
    const formatDate = (d: string) => new Date(d).toLocaleDateString("zh-CN");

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
                            灵慧智慧
                        </span>
                        <Badge className="ml-2 bg-red-500/20 text-red-400 border-red-500/30">
                            <ShieldCheck className="w-3 h-3 mr-1" />
                            管理后台
                        </Badge>
                    </Link>

                    <Link href="/lx-manage-z7x2">
                        <Button variant="ghost" className="text-slate-300 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            返回
                        </Button>
                    </Link>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-8">
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <CardTitle className="text-white flex items-center gap-2">
                                    <Users className="w-5 h-5 text-purple-400" />
                                    会员管理
                                </CardTitle>
                                <CardDescription>共 {totalCount} 位会员</CardDescription>
                            </div>

                            <form onSubmit={handleSearch} className="flex gap-2">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <Input
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="搜索手机号或用户名"
                                        className="pl-10 w-64 bg-slate-800/50 border-slate-700 text-white"
                                    />
                                </div>
                                <Button type="submit" variant="outline" className="border-slate-700 text-slate-300">
                                    搜索
                                </Button>
                            </form>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex items-center justify-center py-20">
                                <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-slate-800">
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">用户</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">手机号</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">余额</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">会员</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">状态</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">交易/调用</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">注册时间</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">操作</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map((u) => (
                                                <tr key={u.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-xs text-white font-semibold">
                                                                {u.username?.[0] || u.phone.slice(-2)}
                                                            </div>
                                                            <span className="text-white">{u.username || "未设置"}</span>
                                                            {u.role === "admin" && (
                                                                <Badge className="bg-red-500/20 text-red-400 text-xs">管理员</Badge>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-slate-300">{u.phone}</td>
                                                    <td className="py-3 px-4 text-purple-400 font-medium">{formatPoints(u.balance)}</td>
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
                                                        {u.status === 1 ? (
                                                            <Badge className="bg-green-500/20 text-green-400">
                                                                <CheckCircle className="w-3 h-3 mr-1" />
                                                                正常
                                                            </Badge>
                                                        ) : (
                                                            <Badge className="bg-red-500/20 text-red-400">
                                                                <Ban className="w-3 h-3 mr-1" />
                                                                停用
                                                            </Badge>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-slate-400 text-sm">
                                                        {u._count.transactions} / {u._count.apiCalls}
                                                    </td>
                                                    <td className="py-3 px-4 text-slate-400 text-sm">{formatDate(u.createdAt)}</td>
                                                    <td className="py-3 px-4">
                                                        {u.role !== "admin" && (
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                                                                        <MoreVertical className="w-4 h-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent className="bg-slate-900 border-slate-700">
                                                                    <DropdownMenuItem
                                                                        className="text-slate-300 hover:bg-slate-800 cursor-pointer"
                                                                        onClick={() => openBalanceDialog(u, "addBalance")}
                                                                    >
                                                                        <Plus className="w-4 h-4 mr-2 text-green-400" />
                                                                        赠送余额
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem
                                                                        className="text-slate-300 hover:bg-slate-800 cursor-pointer"
                                                                        onClick={() => openBalanceDialog(u, "deductBalance")}
                                                                    >
                                                                        <Minus className="w-4 h-4 mr-2 text-orange-400" />
                                                                        扣除余额
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator className="bg-slate-700" />
                                                                    <DropdownMenuItem
                                                                        className={`cursor-pointer ${u.status === 1 ? "text-red-400 hover:bg-red-500/10" : "text-green-400 hover:bg-green-500/10"}`}
                                                                        onClick={() => handleToggleStatus(u)}
                                                                    >
                                                                        <Power className="w-4 h-4 mr-2" />
                                                                        {u.status === 1 ? "停用账号" : "启用账号"}
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* 分页 */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between mt-6">
                                        <p className="text-sm text-slate-400">第 {page} / {totalPages} 页</p>
                                        <div className="flex gap-2">
                                            {page > 1 && (
                                                <Link href={`/lx-manage-z7x2/users?q=${query}&page=${page - 1}`}>
                                                    <Button variant="outline" size="sm" className="border-slate-700">
                                                        上一页
                                                    </Button>
                                                </Link>
                                            )}
                                            {page < totalPages && (
                                                <Link href={`/lx-manage-z7x2/users?q=${query}&page=${page + 1}`}>
                                                    <Button variant="outline" size="sm" className="border-slate-700">
                                                        下一页
                                                    </Button>
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* 余额操作弹窗 */}
            <Dialog open={!!actionUser && !!actionType} onOpenChange={() => { setActionUser(null); setActionType(null); }}>
                <DialogContent className="bg-slate-900 border-slate-800">
                    <DialogHeader>
                        <DialogTitle className="text-white">
                            {actionType === "addBalance" ? "赠送余额" : "扣除余额"}
                        </DialogTitle>
                        <DialogDescription>
                            对用户 {actionUser?.phone} 进行{actionType === "addBalance" ? "赠送" : "扣除"}操作
                            <br />
                            当前余额: <span className="text-purple-400">{actionUser?.balance} 点</span>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">
                                {actionType === "addBalance" ? "赠送点数" : "扣除点数"}
                            </Label>
                            <div className="relative">
                                <Zap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                                <Input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="pl-10 bg-slate-800 border-slate-700 text-white"
                                    placeholder="请输入点数"
                                    min="1"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">备注（选填）</Label>
                            <Input
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="操作原因"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setActionUser(null); setActionType(null); }} className="border-slate-700 text-slate-300">
                            取消
                        </Button>
                        <Button
                            onClick={() => actionUser && actionType && handleAction(actionUser.id, actionType)}
                            disabled={saving || !amount}
                            className={actionType === "addBalance" ? "bg-green-600 hover:bg-green-700" : "bg-orange-600 hover:bg-orange-700"}
                        >
                            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                            确认{actionType === "addBalance" ? "赠送" : "扣除"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
