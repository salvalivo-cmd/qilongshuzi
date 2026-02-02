"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Sparkles,
    ShieldCheck,
    ArrowLeft,
    Package,
    Zap,
    Crown,
    Plus,
    Edit2,
    Power,
    Loader2,
} from "lucide-react";
import { toast } from "sonner";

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

export default function AdminPackagesPage() {
    const router = useRouter();
    const [packages, setPackages] = useState<PackageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // 编辑弹窗
    const [editPackage, setEditPackage] = useState<PackageItem | null>(null);
    const [editForm, setEditForm] = useState({
        name: "",
        type: "points",
        price: "",
        points: "",
        duration: "",
    });

    // 新建弹窗
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [addForm, setAddForm] = useState({
        name: "",
        type: "points",
        price: "",
        points: "",
        duration: "",
    });

    useEffect(() => {
        checkAuth();
        fetchPackages();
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

    const fetchPackages = async () => {
        try {
            const res = await fetch("/api/lx-manage-z7x2/packages");
            if (res.ok) {
                const data = await res.json();
                setPackages(data.packages);
            }
        } catch (error) {
            console.error("获取套餐失败:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (pkg: PackageItem) => {
        setEditPackage(pkg);
        setEditForm({
            name: pkg.name,
            type: pkg.type,
            price: pkg.price.toString(),
            points: pkg.points?.toString() || "",
            duration: pkg.duration?.toString() || "",
        });
    };

    const handleUpdatePackage = async () => {
        if (!editPackage) return;

        setSaving(true);
        try {
            const res = await fetch("/api/lx-manage-z7x2/packages", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: editPackage.id,
                    name: editForm.name,
                    type: editForm.type,
                    price: parseFloat(editForm.price),
                    points: editForm.points ? parseInt(editForm.points) : null,
                    duration: editForm.duration ? parseInt(editForm.duration) : null,
                }),
            });

            if (res.ok) {
                toast.success("套餐更新成功");
                setEditPackage(null);
                fetchPackages();
            } else {
                const data = await res.json();
                toast.error(data.error || "更新失败");
            }
        } catch {
            toast.error("更新失败");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (pkg: PackageItem) => {
        try {
            const res = await fetch("/api/lx-manage-z7x2/packages", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: pkg.id,
                    isActive: !pkg.isActive,
                }),
            });

            if (res.ok) {
                toast.success(pkg.isActive ? "套餐已停用" : "套餐已启用");
                setPackages(prev =>
                    prev.map(p => p.id === pkg.id ? { ...p, isActive: !p.isActive } : p)
                );
            } else {
                const data = await res.json();
                toast.error(data.error || "操作失败");
            }
        } catch {
            toast.error("操作失败");
        }
    };

    const handleCreatePackage = async () => {
        if (!addForm.name || !addForm.price) {
            toast.error("请填写必填字段");
            return;
        }

        setSaving(true);
        try {
            const res = await fetch("/api/lx-manage-z7x2/packages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: addForm.name,
                    type: addForm.type,
                    price: parseFloat(addForm.price),
                    points: addForm.points ? parseInt(addForm.points) : null,
                    duration: addForm.duration ? parseInt(addForm.duration) : null,
                }),
            });

            if (res.ok) {
                toast.success("套餐创建成功");
                setShowAddDialog(false);
                setAddForm({ name: "", type: "points", price: "", points: "", duration: "" });
                fetchPackages();
            } else {
                const data = await res.json();
                toast.error(data.error || "创建失败");
            }
        } catch {
            toast.error("创建失败");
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
                <h1 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
                    <Package className="w-6 h-6 text-purple-400" />
                    套餐管理
                </h1>

                {/* 套餐管理 */}
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-white">充值套餐</CardTitle>
                            <CardDescription>管理用户可购买的套餐</CardDescription>
                        </div>
                        <Button className="bg-purple-600 hover:bg-purple-700" onClick={() => setShowAddDialog(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            添加套餐
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {packages.length === 0 ? (
                            <div className="text-center py-12 text-slate-400">
                                暂无套餐，点击上方按钮添加
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {packages.map((pkg) => (
                                    <div
                                        key={pkg.id}
                                        className={`p-4 rounded-lg border ${pkg.isActive ? "border-slate-700 bg-slate-800/50" : "border-slate-800 bg-slate-900/50 opacity-60"}`}
                                    >
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${pkg.isActive ? "from-purple-500 to-blue-500" : "from-slate-600 to-slate-700"} flex items-center justify-center`}>
                                                {pkg.type === "monthly" ? (
                                                    <Crown className="w-5 h-5 text-white" />
                                                ) : (
                                                    <Zap className="w-5 h-5 text-white" />
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-white">{pkg.name}</h3>
                                                <p className="text-xs text-slate-400">
                                                    {pkg.type === "monthly" ? "会员订阅" : "点数充值"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">价格</span>
                                                <span className="text-white">¥{pkg.price}</span>
                                            </div>
                                            {pkg.points && (
                                                <div className="flex justify-between">
                                                    <span className="text-slate-400">点数</span>
                                                    <span className="text-purple-400">{pkg.points} 点</span>
                                                </div>
                                            )}
                                            {pkg.duration && (
                                                <div className="flex justify-between">
                                                    <span className="text-slate-400">时长</span>
                                                    <span className="text-white">{pkg.duration} 天</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">状态</span>
                                                <Badge className={pkg.isActive ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                                                    {pkg.isActive ? "启用" : "停用"}
                                                </Badge>
                                            </div>
                                        </div>
                                        <div className="mt-4 flex gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="flex-1 border-slate-600 text-slate-300 text-xs"
                                                onClick={() => handleEditClick(pkg)}
                                            >
                                                <Edit2 className="w-3 h-3 mr-1" />
                                                编辑
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className={`flex-1 text-xs ${pkg.isActive ? "border-orange-600 text-orange-400 hover:bg-orange-500/10" : "border-green-600 text-green-400 hover:bg-green-500/10"}`}
                                                onClick={() => handleToggleActive(pkg)}
                                            >
                                                <Power className="w-3 h-3 mr-1" />
                                                {pkg.isActive ? "停用" : "启用"}
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* 编辑套餐弹窗 */}
            <Dialog open={!!editPackage} onOpenChange={(open) => !open && setEditPackage(null)}>
                <DialogContent className="bg-slate-900 border-slate-800">
                    <DialogHeader>
                        <DialogTitle className="text-white">编辑套餐</DialogTitle>
                        <DialogDescription>修改套餐信息</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">套餐名称</Label>
                            <Input
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                className="bg-slate-800 border-slate-700 text-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">套餐类型</Label>
                            <Select value={editForm.type} onValueChange={(v) => setEditForm({ ...editForm, type: v })}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-700">
                                    <SelectItem value="points" className="text-white">点数充值</SelectItem>
                                    <SelectItem value="monthly" className="text-white">会员订阅</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">价格 (¥)</Label>
                                <Input
                                    type="number"
                                    value={editForm.price}
                                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">点数</Label>
                                <Input
                                    type="number"
                                    value={editForm.points}
                                    onChange={(e) => setEditForm({ ...editForm, points: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                />
                            </div>
                        </div>
                        {editForm.type === "monthly" && (
                            <div className="space-y-2">
                                <Label className="text-slate-300">时长 (天)</Label>
                                <Input
                                    type="number"
                                    value={editForm.duration}
                                    onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                />
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditPackage(null)} className="border-slate-700 text-slate-300">
                            取消
                        </Button>
                        <Button onClick={handleUpdatePackage} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            保存
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* 添加套餐弹窗 */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="bg-slate-900 border-slate-800">
                    <DialogHeader>
                        <DialogTitle className="text-white">添加套餐</DialogTitle>
                        <DialogDescription>创建新的充值套餐</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">套餐名称 *</Label>
                            <Input
                                value={addForm.name}
                                onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="如：体验包"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">套餐类型</Label>
                            <Select value={addForm.type} onValueChange={(v) => setAddForm({ ...addForm, type: v })}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-700">
                                    <SelectItem value="points" className="text-white">点数充值</SelectItem>
                                    <SelectItem value="monthly" className="text-white">会员订阅</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">价格 (¥) *</Label>
                                <Input
                                    type="number"
                                    value={addForm.price}
                                    onChange={(e) => setAddForm({ ...addForm, price: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                    placeholder="10"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">点数</Label>
                                <Input
                                    type="number"
                                    value={addForm.points}
                                    onChange={(e) => setAddForm({ ...addForm, points: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                    placeholder="100"
                                />
                            </div>
                        </div>
                        {addForm.type === "monthly" && (
                            <div className="space-y-2">
                                <Label className="text-slate-300">时长 (天)</Label>
                                <Input
                                    type="number"
                                    value={addForm.duration}
                                    onChange={(e) => setAddForm({ ...addForm, duration: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                    placeholder="30"
                                />
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)} className="border-slate-700 text-slate-300">
                            取消
                        </Button>
                        <Button onClick={handleCreatePackage} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            创建
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
