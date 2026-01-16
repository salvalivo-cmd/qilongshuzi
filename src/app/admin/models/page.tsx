"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    Bot,
    Zap,
    Edit2,
    Power,
    Loader2,
    Save,
    Plus,
    Folder,
    Trash2,
} from "lucide-react";
import { toast } from "sonner";

interface ModelGroup {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
    color: string | null;
    description: string | null;
    isActive: boolean;
    _count?: { models: number };
}

interface AIModel {
    id: string;
    name: string;
    provider: string;
    pricePerCall: number;
    description: string | null;
    groupId: string | null;
    wavespeedModel: string | null;
    templateUrl: string | null;
    uiConfig: string | null;
    isActive: boolean;
    isHot: boolean;
}

export default function AdminModelsPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("models");
    const [models, setModels] = useState<AIModel[]>([]);
    const [groups, setGroups] = useState<ModelGroup[]>([]);
    const [loading, setLoading] = useState(true);

    // 编辑模型弹窗
    const [editModel, setEditModel] = useState<AIModel | null>(null);
    const [editPrice, setEditPrice] = useState("");
    const [editGroupId, setEditGroupId] = useState("");
    const [editWavespeedModel, setEditWavespeedModel] = useState("");
    const [saving, setSaving] = useState(false);

    // 新增模型弹窗
    const [showAddModelDialog, setShowAddModelDialog] = useState(false);
    const [modelForm, setModelForm] = useState({
        id: "",
        name: "",
        provider: "",
        pricePerCall: "",
        description: "",
        groupId: "none",
        wavespeedModel: "",
        templateUrl: "",
        uiConfig: "",
    });

    // 新建/编辑分组弹窗
    const [showGroupDialog, setShowGroupDialog] = useState(false);
    const [editGroup, setEditGroup] = useState<ModelGroup | null>(null);
    const [groupForm, setGroupForm] = useState({ name: "", slug: "", description: "", color: "from-blue-500 to-cyan-500" });

    // 删除确认弹窗
    const [deleteModel, setDeleteModel] = useState<AIModel | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [modelsRes, groupsRes] = await Promise.all([
                fetch("/api/admin/models"),
                fetch("/api/admin/groups"),
            ]);
            const modelsData = await modelsRes.json();
            const groupsData = await groupsRes.json();

            if (modelsRes.ok) setModels(modelsData.models || []);
            if (groupsRes.ok) setGroups(groupsData.groups || []);

            if (!modelsRes.ok && modelsRes.status === 403) {
                router.push("/dashboard");
            }
        } catch {
            toast.error("获取数据失败");
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (model: AIModel) => {
        setEditModel(model);
        setEditPrice(model.pricePerCall.toString());
        setEditGroupId(model.groupId || "none");
        setEditWavespeedModel(model.wavespeedModel || "");
    };

    const handleSaveModel = async () => {
        if (!editModel) return;

        const price = parseFloat(editPrice);
        if (isNaN(price) || price < 0) {
            toast.error("请输入有效的价格");
            return;
        }

        setSaving(true);
        try {
            const res = await fetch("/api/admin/models", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: editModel.id,
                    pricePerCall: price,
                    groupId: editGroupId === "none" ? null : editGroupId,
                    wavespeedModel: editWavespeedModel || null,
                }),
            });

            if (res.ok) {
                toast.success("保存成功");
                setModels((prev) =>
                    prev.map((m) =>
                        m.id === editModel.id
                            ? { ...m, pricePerCall: price, groupId: editGroupId === "none" ? null : editGroupId, wavespeedModel: editWavespeedModel || null }
                            : m
                    )
                );
                setEditModel(null);
            } else {
                const data = await res.json();
                toast.error(data.error);
            }
        } catch {
            toast.error("保存失败");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (model: AIModel) => {
        try {
            const res = await fetch("/api/admin/models", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: model.id,
                    isActive: !model.isActive,
                }),
            });

            if (res.ok) {
                toast.success(model.isActive ? "模型已停用" : "模型已启用");
                setModels((prev) =>
                    prev.map((m) => (m.id === model.id ? { ...m, isActive: !m.isActive } : m))
                );
            }
        } catch {
            toast.error("操作失败");
        }
    };

    // 点击删除按钮 - 打开确认弹窗
    const handleDeleteModel = (model: AIModel) => {
        setDeleteModel(model);
    };

    // 确认删除 - 实际执行删除操作
    const confirmDelete = async () => {
        if (!deleteModel) return;

        setDeleting(true);
        try {
            const res = await fetch(`/api/admin/models?id=${deleteModel.id}`, {
                method: "DELETE",
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("模型已删除");
                setModels((prev) => prev.filter((m) => m.id !== deleteModel.id));
                setDeleteModel(null);
            } else {
                toast.error(data.error || "删除失败");
            }
        } catch (err) {
            console.error("删除模型错误:", err);
            toast.error("删除失败，请重试");
        } finally {
            setDeleting(false);
        }
    };

    const handleCreateGroup = async () => {
        if (!groupForm.name || !groupForm.slug) {
            toast.error("名称和标识必填");
            return;
        }

        setSaving(true);
        try {
            const res = await fetch("/api/admin/groups", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(groupForm),
            });

            const data = await res.json();
            if (res.ok) {
                toast.success("分组创建成功");
                setGroups((prev) => [...prev, data.group]);
                setShowGroupDialog(false);
                setGroupForm({ name: "", slug: "", description: "", color: "from-blue-500 to-cyan-500" });
            } else {
                toast.error(data.error);
            }
        } catch {
            toast.error("创建失败");
        } finally {
            setSaving(false);
        }
    };

    const handleEditGroupClick = (group: ModelGroup) => {
        setEditGroup(group);
        setGroupForm({
            name: group.name,
            slug: group.slug,
            description: group.description || "",
            color: group.color || "from-blue-500 to-cyan-500"
        });
        setShowGroupDialog(true);
    };

    const handleUpdateGroup = async () => {
        if (!editGroup || !groupForm.name || !groupForm.slug) {
            toast.error("名称和标识必填");
            return;
        }

        setSaving(true);
        try {
            const res = await fetch("/api/admin/groups", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: editGroup.id, ...groupForm }),
            });

            const data = await res.json();
            if (res.ok) {
                toast.success("分组更新成功");
                setGroups((prev) =>
                    prev.map((g) => (g.id === editGroup.id ? { ...g, ...groupForm } : g))
                );
                setShowGroupDialog(false);
                setEditGroup(null);
                setGroupForm({ name: "", slug: "", description: "", color: "from-blue-500 to-cyan-500" });
            } else {
                toast.error(data.error);
            }
        } catch {
            toast.error("更新失败");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteGroup = async (group: ModelGroup) => {
        if (!confirm(`确定删除分组 "${group.name}"？该分组下的模型将变为无分组状态。`)) return;

        try {
            const res = await fetch(`/api/admin/groups?id=${group.id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                toast.success("分组已删除");
                setGroups((prev) => prev.filter((g) => g.id !== group.id));
                // 更新模型列表中属于该分组的模型
                setModels((prev) =>
                    prev.map((m) => (m.groupId === group.id ? { ...m, groupId: null } : m))
                );
            }
        } catch {
            toast.error("删除失败");
        }
    };

    const handleCreateModel = async () => {
        if (!modelForm.id || !modelForm.name || !modelForm.provider || !modelForm.pricePerCall) {
            toast.error("请填写必填字段");
            return;
        }

        setSaving(true);
        try {
            const res = await fetch("/api/admin/models", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...modelForm,
                    pricePerCall: parseFloat(modelForm.pricePerCall),
                    groupId: modelForm.groupId === "none" ? null : modelForm.groupId,
                }),
            });

            const data = await res.json();
            if (res.ok) {
                toast.success("模型创建成功");
                setModels((prev) => [...prev, data.model]);
                setShowAddModelDialog(false);
                setModelForm({ id: "", name: "", provider: "", pricePerCall: "", description: "", groupId: "none", wavespeedModel: "", templateUrl: "", uiConfig: "" });
            } else {
                toast.error(data.error);
            }
        } catch {
            toast.error("创建失败");
        } finally {
            setSaving(false);
        }
    };

    const getGroupName = (groupId: string | null) => {
        if (!groupId) return "未分组";
        const group = groups.find((g) => g.id === groupId);
        return group?.name || "未知分组";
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
                        <Badge className="ml-2 bg-red-500/20 text-red-400 border-red-500/30">
                            <ShieldCheck className="w-3 h-3 mr-1" />
                            管理后台
                        </Badge>
                    </Link>

                    <Link href="/admin">
                        <Button variant="ghost" className="text-slate-300 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            返回
                        </Button>
                    </Link>
                </div>
            </nav>

            <div className="container mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Bot className="w-6 h-6 text-purple-400" />
                        模型与分组管理
                    </h1>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                    </div>
                ) : (
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList className="bg-slate-800/50 mb-6">
                            <TabsTrigger value="models" className="data-[state=active]:bg-purple-600">
                                <Bot className="w-4 h-4 mr-2" />
                                模型列表
                            </TabsTrigger>
                            <TabsTrigger value="groups" className="data-[state=active]:bg-purple-600">
                                <Folder className="w-4 h-4 mr-2" />
                                分组管理
                            </TabsTrigger>
                        </TabsList>

                        {/* 模型列表 */}
                        <TabsContent value="models">
                            <Card className="bg-slate-900/50 border-slate-800">
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-white">AI 模型列表</CardTitle>
                                        <CardDescription>设置模型定价和分组</CardDescription>
                                    </div>
                                    <Button className="bg-purple-600 hover:bg-purple-700" onClick={() => setShowAddModelDialog(true)}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        新增模型
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-slate-800">
                                                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">模型</th>
                                                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">WaveSpeed API</th>
                                                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">分组</th>
                                                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">价格</th>
                                                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">状态</th>
                                                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">操作</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {models.map((model) => (
                                                    <tr key={model.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                                                        <td className="py-4 px-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                                                                    <Bot className="w-5 h-5 text-white" />
                                                                </div>
                                                                <div>
                                                                    <p className="text-white font-medium">{model.name}</p>
                                                                    <p className="text-xs text-slate-500">{model.provider}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            {model.wavespeedModel ? (
                                                                <code className="text-xs bg-slate-800 px-2 py-1 rounded text-cyan-400">
                                                                    {model.wavespeedModel}
                                                                </code>
                                                            ) : (
                                                                <span className="text-slate-500 text-sm">未配置</span>
                                                            )}
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <Badge variant="outline" className="border-slate-600 text-slate-300">
                                                                <Folder className="w-3 h-3 mr-1" />
                                                                {getGroupName(model.groupId)}
                                                            </Badge>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <Badge className="bg-purple-500/20 text-purple-400 text-base px-3 py-1">
                                                                <Zap className="w-4 h-4 mr-1" />
                                                                {model.pricePerCall} 点/次
                                                            </Badge>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <Badge className={model.isActive ? "bg-green-500/20 text-green-400" : "bg-slate-500/20 text-slate-400"}>
                                                                {model.isActive ? "已启用" : "已停用"}
                                                            </Badge>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex gap-2">
                                                                <Button size="sm" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800" onClick={() => handleEditClick(model)}>
                                                                    <Edit2 className="w-4 h-4 mr-1" />
                                                                    编辑
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    className={`border-slate-600 ${model.isActive ? "text-red-400 hover:bg-red-500/10" : "text-green-400 hover:bg-green-500/10"}`}
                                                                    onClick={() => handleToggleActive(model)}
                                                                >
                                                                    <Power className="w-4 h-4 mr-1" />
                                                                    {model.isActive ? "停用" : "启用"}
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                                                                    onClick={() => handleDeleteModel(model)}
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* 分组管理 */}
                        <TabsContent value="groups">
                            <Card className="bg-slate-900/50 border-slate-800">
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-white">分组管理</CardTitle>
                                        <CardDescription>管理模型分类分组</CardDescription>
                                    </div>
                                    <Button className="bg-purple-600 hover:bg-purple-700" onClick={() => setShowGroupDialog(true)}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        新建分组
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {groups.map((group) => (
                                            <div key={group.id} className="p-4 rounded-lg border border-slate-700 bg-slate-800/50">
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${group.color || "from-purple-500 to-blue-500"} flex items-center justify-center`}>
                                                            <Folder className="w-5 h-5 text-white" />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-semibold text-white">{group.name}</h3>
                                                            <p className="text-xs text-slate-400">/{group.slug}</p>
                                                        </div>
                                                    </div>
                                                    <Badge className="bg-purple-500/20 text-purple-400">
                                                        {group._count?.models || 0} 个模型
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-slate-400 mb-4">{group.description || "暂无描述"}</p>
                                                <div className="flex gap-2">
                                                    <Button size="sm" variant="outline" className="flex-1 border-slate-600 text-slate-300 text-xs" onClick={() => handleEditGroupClick(group)}>
                                                        <Edit2 className="w-3 h-3 mr-1" />
                                                        编辑
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                                                        onClick={() => handleDeleteGroup(group)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                )}
            </div>

            {/* 编辑模型弹窗 */}
            <Dialog open={!!editModel} onOpenChange={() => setEditModel(null)}>
                <DialogContent className="bg-slate-900 border-slate-800">
                    <DialogHeader>
                        <DialogTitle className="text-white">编辑模型</DialogTitle>
                        <DialogDescription>设置 {editModel?.name} 的价格和分组</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">调用价格（点数/次）</Label>
                            <div className="relative">
                                <Zap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                                <Input
                                    type="number"
                                    value={editPrice}
                                    onChange={(e) => setEditPrice(e.target.value)}
                                    className="pl-10 bg-slate-800 border-slate-700 text-white"
                                    min="0"
                                    step="0.1"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">所属分组</Label>
                            <Select value={editGroupId} onValueChange={setEditGroupId}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue placeholder="选择分组" />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-700">
                                    <SelectItem value="none" className="text-white hover:bg-slate-800">未分组</SelectItem>
                                    {groups.map((group) => (
                                        <SelectItem key={group.id} value={group.id} className="text-white hover:bg-slate-800">
                                            {group.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">WaveSpeed 模型路径</Label>
                            <Input
                                value={editWavespeedModel}
                                onChange={(e) => setEditWavespeedModel(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white font-mono text-sm"
                                placeholder="如: google/nano-banana-pro"
                            />
                            <p className="text-xs text-slate-500">
                                API 端点: https://api.wavespeed.ai/api/v3/{"{model}"}
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditModel(null)} className="border-slate-700 text-slate-300">
                            取消
                        </Button>
                        <Button onClick={handleSaveModel} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                            保存
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* 新建/编辑分组弹窗 */}
            <Dialog open={showGroupDialog} onOpenChange={(open) => {
                setShowGroupDialog(open);
                if (!open) {
                    setEditGroup(null);
                    setGroupForm({ name: "", slug: "", description: "", color: "from-blue-500 to-cyan-500" });
                }
            }}>
                <DialogContent className="bg-slate-900 border-slate-800">
                    <DialogHeader>
                        <DialogTitle className="text-white">{editGroup ? "编辑分组" : "新建分组"}</DialogTitle>
                        <DialogDescription>{editGroup ? "修改分组信息" : "创建一个新的模型分组"}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">分组名称 *</Label>
                            <Input
                                value={groupForm.name}
                                onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="如：文本生成"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">URL 标识 *</Label>
                            <Input
                                value={groupForm.slug}
                                onChange={(e) => setGroupForm({ ...groupForm, slug: e.target.value })}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="如：text"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">描述</Label>
                            <Input
                                value={groupForm.description}
                                onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="分组简短描述"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowGroupDialog(false)} className="border-slate-700 text-slate-300">
                            取消
                        </Button>
                        <Button onClick={editGroup ? handleUpdateGroup : handleCreateGroup} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : editGroup ? <Save className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                            {editGroup ? "保存" : "创建"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* 新增模型弹窗 */}
            <Dialog open={showAddModelDialog} onOpenChange={(open) => {
                setShowAddModelDialog(open);
                if (!open) {
                    setModelForm({ id: "", name: "", provider: "", pricePerCall: "", description: "", groupId: "none", wavespeedModel: "", templateUrl: "", uiConfig: "" });
                }
            }}>
                <DialogContent className="bg-slate-900 border-slate-800 max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-white">新增模型</DialogTitle>
                        <DialogDescription>添加一个新的 AI 模型</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">模型 ID *</Label>
                                <Input
                                    value={modelForm.id}
                                    onChange={(e) => setModelForm({ ...modelForm, id: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                    placeholder="如：gpt-5"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">模型名称 *</Label>
                                <Input
                                    value={modelForm.name}
                                    onChange={(e) => setModelForm({ ...modelForm, name: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                    placeholder="如：GPT-5"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">服务提供商 *</Label>
                                <Select value={modelForm.provider} onValueChange={(v) => setModelForm({ ...modelForm, provider: v })}>
                                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                        <SelectValue placeholder="选择提供商" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-slate-900 border-slate-700">
                                        <SelectItem value="wavespeed" className="text-white hover:bg-slate-800">WaveSpeed AI (推荐)</SelectItem>
                                        <SelectItem value="openai" className="text-white hover:bg-slate-800">OpenAI</SelectItem>
                                        <SelectItem value="google" className="text-white hover:bg-slate-800">Google AI</SelectItem>
                                        <SelectItem value="custom" className="text-white hover:bg-slate-800">自定义</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">价格（点/次） *</Label>
                                <div className="relative">
                                    <Zap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                                    <Input
                                        type="number"
                                        value={modelForm.pricePerCall}
                                        onChange={(e) => setModelForm({ ...modelForm, pricePerCall: e.target.value })}
                                        className="pl-10 bg-slate-800 border-slate-700 text-white"
                                        placeholder="5"
                                        min="0"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">所属分组</Label>
                            <Select value={modelForm.groupId} onValueChange={(v) => setModelForm({ ...modelForm, groupId: v })}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue placeholder="选择分组" />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-700">
                                    <SelectItem value="none" className="text-white hover:bg-slate-800">未分组</SelectItem>
                                    {groups.map((group) => (
                                        <SelectItem key={group.id} value={group.id} className="text-white hover:bg-slate-800">
                                            {group.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">描述</Label>
                            <Input
                                value={modelForm.description}
                                onChange={(e) => setModelForm({ ...modelForm, description: e.target.value })}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="模型简短描述"
                            />
                        </div>

                        {/* WaveSpeed 模型特有配置 */}
                        {modelForm.provider === "wavespeed" && (
                            <>
                                <div className="space-y-2">
                                    <Label className="text-slate-300">WaveSpeed 模型路径 *</Label>
                                    <Input
                                        value={modelForm.wavespeedModel}
                                        onChange={(e) => setModelForm({ ...modelForm, wavespeedModel: e.target.value })}
                                        className="bg-slate-800 border-slate-700 text-white font-mono text-sm"
                                        placeholder="如: openai/sora-2/image-to-video"
                                    />
                                    <p className="text-xs text-slate-500">
                                        API 端点: https://api.wavespeed.ai/api/v3/{"{model}"}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-300">模板参考链接</Label>
                                    <Input
                                        value={modelForm.templateUrl}
                                        onChange={(e) => setModelForm({ ...modelForm, templateUrl: e.target.value })}
                                        className="bg-slate-800 border-slate-700 text-white text-sm"
                                        placeholder="如: https://wavespeed.ai/models/openai/sora-2/image-to-video"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-slate-300">输入类型</Label>
                                        <Select
                                            value={(() => {
                                                try {
                                                    const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : {};
                                                    return cfg.inputs?.find((i: any) => i.type === 'image')
                                                        ? (cfg.inputs?.find((i: any) => i.type === 'textarea') ? 'both' : 'image')
                                                        : 'text';
                                                } catch { return 'text'; }
                                            })()}
                                            onValueChange={(v) => {
                                                const baseInputs = v === 'text'
                                                    ? [{ name: 'prompt', type: 'textarea', label: '提示词', required: true, placeholder: '描述你想生成的内容...' }]
                                                    : v === 'image'
                                                        ? [{ name: 'image', type: 'image', label: '上传图片', required: true }]
                                                        : [{ name: 'prompt', type: 'textarea', label: '提示词', required: true, placeholder: '描述你想生成的内容...' }, { name: 'image', type: 'image', label: '参考图片', required: false }];
                                                setModelForm({ ...modelForm, uiConfig: JSON.stringify({ inputs: baseInputs, outputType: 'image' }, null, 2) });
                                            }}
                                        >
                                            <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                                <SelectValue placeholder="选择输入类型" />
                                            </SelectTrigger>
                                            <SelectContent className="bg-slate-900 border-slate-700">
                                                <SelectItem value="text" className="text-white hover:bg-slate-800">仅文本</SelectItem>
                                                <SelectItem value="image" className="text-white hover:bg-slate-800">仅图片</SelectItem>
                                                <SelectItem value="both" className="text-white hover:bg-slate-800">文本+图片</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-300">输出类型</Label>
                                        <Select
                                            value={(() => {
                                                try {
                                                    const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : {};
                                                    return cfg.outputType || 'image';
                                                } catch { return 'image'; }
                                            })()}
                                            onValueChange={(v) => {
                                                try {
                                                    const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : { inputs: [], outputType: 'image' };
                                                    cfg.outputType = v;
                                                    setModelForm({ ...modelForm, uiConfig: JSON.stringify(cfg, null, 2) });
                                                } catch {
                                                    setModelForm({ ...modelForm, uiConfig: JSON.stringify({ inputs: [], outputType: v }, null, 2) });
                                                }
                                            }}
                                        >
                                            <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-slate-900 border-slate-700">
                                                <SelectItem value="image" className="text-white hover:bg-slate-800">图片</SelectItem>
                                                <SelectItem value="video" className="text-white hover:bg-slate-800">视频</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-300">界面配置 (JSON)</Label>
                                    <Textarea
                                        value={modelForm.uiConfig}
                                        onChange={(e) => setModelForm({ ...modelForm, uiConfig: e.target.value })}
                                        className="bg-slate-800 border-slate-700 text-white font-mono text-xs min-h-[100px]"
                                        placeholder={`{\n  "inputs": [...],\n  "outputType": "image"\n}`}
                                    />
                                    <p className="text-xs text-slate-500">
                                        高级配置：可直接编辑 JSON 添加更多参数
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddModelDialog(false)} className="border-slate-700 text-slate-300">
                            取消
                        </Button>
                        <Button onClick={handleCreateModel} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                            创建模型
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* 删除确认弹窗 */}
            <Dialog open={!!deleteModel} onOpenChange={(open) => !open && setDeleteModel(null)}>
                <DialogContent className="bg-slate-900 border-slate-800 max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-white flex items-center gap-2">
                            <Trash2 className="w-5 h-5 text-red-400" />
                            确认删除模型
                        </DialogTitle>
                        <DialogDescription>
                            您确定要删除模型 <span className="text-white font-semibold">"{deleteModel?.name}"</span> 吗？
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                            ⚠️ 此操作不可恢复！删除后该模型将从系统中永久移除，包括前台展示页面。
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteModel(null)} className="border-slate-700 text-slate-300">
                            取消
                        </Button>
                        <Button onClick={confirmDelete} disabled={deleting} className="bg-red-600 hover:bg-red-700">
                            {deleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                            确认删除
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
