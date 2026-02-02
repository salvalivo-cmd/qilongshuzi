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
import { Checkbox } from "@/components/ui/checkbox";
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
    Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { getModelConfigByUrl, modelConfigToJson, extractModelPathFromUrl } from "@/lib/wavespeed-models";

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
    enableBase64Output: boolean;  // 新增：是否启用 BASE64 输出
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
    const [editEnableBase64Output, setEditEnableBase64Output] = useState(false);  // BASE64 输出开关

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

    // 快速新增预设模型
    const [showQuickAddDialog, setShowQuickAddDialog] = useState(false);
    const [quickAddUrl, setQuickAddUrl] = useState("");
    const [quickAddPrice, setQuickAddPrice] = useState("5");
    const [quickAddGroupId, setQuickAddGroupId] = useState("none");
    const [quickAddLoading, setQuickAddLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [modelsRes, groupsRes] = await Promise.all([
                fetch("/api/lx-manage-z7x2/models"),
                fetch("/api/lx-manage-z7x2/groups"),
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
        setEditEnableBase64Output(model.enableBase64Output || false);  // 设置 BASE64 开关状态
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
            const res = await fetch("/api/lx-manage-z7x2/models", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: editModel.id,
                    pricePerCall: price,
                    groupId: editGroupId === "none" ? null : editGroupId,
                    wavespeedModel: editWavespeedModel || null,
                    enableBase64Output: editEnableBase64Output,  // 保存 BASE64 配置
                }),
            });

            if (res.ok) {
                toast.success("保存成功");
                setModels((prev) =>
                    prev.map((m) =>
                        m.id === editModel.id
                            ? { ...m, pricePerCall: price, groupId: editGroupId === "none" ? null : editGroupId, wavespeedModel: editWavespeedModel || null, enableBase64Output: editEnableBase64Output }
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
            const res = await fetch("/api/lx-manage-z7x2/models", {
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
            const res = await fetch(`/api/lx-manage-z7x2/models?id=${deleteModel.id}`, {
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
            const res = await fetch("/api/lx-manage-z7x2/groups", {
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
            const res = await fetch("/api/lx-manage-z7x2/groups", {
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
            const res = await fetch(`/api/lx-manage-z7x2/groups?id=${group.id}`, {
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
            const res = await fetch("/api/lx-manage-z7x2/models", {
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

    // 快速新增预设模型
    const handleQuickAddModel = async () => {
        if (!quickAddUrl) {
            toast.error("请输入 WaveSpeed 模型链接");
            return;
        }

        const config = getModelConfigByUrl(quickAddUrl);
        const modelPath = extractModelPathFromUrl(quickAddUrl);

        if (!config || !modelPath) {
            toast.error("未找到该模型的预设配置，请使用普通新增功能手动配置");
            return;
        }

        const price = parseFloat(quickAddPrice);
        if (isNaN(price) || price < 0) {
            toast.error("请输入有效的价格");
            return;
        }

        // 自动生成模型 ID 和名称
        const modelId = modelPath.replace(/\//g, "-");
        const modelName = modelPath
            .split("/")
            .map(part => part.charAt(0).toUpperCase() + part.slice(1))
            .join(" ")
            .replace(/-/g, " ");

        setQuickAddLoading(true);
        try {
            const res = await fetch("/api/lx-manage-z7x2/models", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: modelId,
                    name: modelName,
                    provider: "wavespeed",
                    pricePerCall: price,
                    description: `WaveSpeed ${modelName} 模型`,
                    groupId: quickAddGroupId === "none" ? null : quickAddGroupId,
                    wavespeedModel: modelPath,
                    templateUrl: quickAddUrl,
                    uiConfig: JSON.stringify(config),
                }),
            });

            const data = await res.json();
            if (res.ok) {
                toast.success(`模型 "${modelName}" 创建成功！`);
                setModels((prev) => [...prev, data.model]);
                setShowQuickAddDialog(false);
                setQuickAddUrl("");
                setQuickAddPrice("5");
                setQuickAddGroupId("none");
            } else {
                toast.error(data.error || "创建失败");
            }
        } catch {
            toast.error("创建失败，请重试");
        } finally {
            setQuickAddLoading(false);
        }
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

                    <Link href="/lx-manage-z7x2">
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
                                    <div className="flex gap-2">
                                        <Button
                                            className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-white"
                                            onClick={() => setShowQuickAddDialog(true)}
                                        >
                                            <Wand2 className="w-4 h-4 mr-2" />
                                            快速新增
                                        </Button>
                                        <Button className="bg-purple-600 hover:bg-purple-700" onClick={() => setShowAddModelDialog(true)}>
                                            <Plus className="w-4 h-4 mr-2" />
                                            新增模型
                                        </Button>
                                    </div>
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
                        <div className="flex items-center space-x-2 p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                            <Checkbox
                                id="enable-base64"
                                checked={editEnableBase64Output}
                                onCheckedChange={(checked) => setEditEnableBase64Output(!!checked)}
                                className="border-slate-600"
                            />
                            <div className="flex-1">
                                <Label htmlFor="enable-base64" className="text-slate-300 cursor-pointer">
                                    启用 BASE64 输出
                                </Label>
                                <p className="text-xs text-slate-500 mt-1">
                                    直接返回 BASE64 编码内容，而非托管 URL（仅限 API）
                                </p>
                            </div>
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
                <DialogContent className="bg-slate-900 border-slate-800 max-w-lg max-h-[90vh] flex flex-col">
                    <DialogHeader className="flex-shrink-0">
                        <DialogTitle className="text-white">新增模型</DialogTitle>
                        <DialogDescription>添加一个新的 AI 模型</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4 overflow-y-auto flex-1 pr-2">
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
                                    <div className="flex gap-2">
                                        <Input
                                            value={modelForm.templateUrl}
                                            onChange={(e) => {
                                                const url = e.target.value;
                                                setModelForm({ ...modelForm, templateUrl: url });
                                                // 尝试自动提取模型路径
                                                if (url && !modelForm.wavespeedModel) {
                                                    const modelPath = extractModelPathFromUrl(url);
                                                    if (modelPath) {
                                                        setModelForm(prev => ({ ...prev, wavespeedModel: modelPath }));
                                                    }
                                                }
                                            }}
                                            className="bg-slate-800 border-slate-700 text-white text-sm flex-1"
                                            placeholder="如: https://wavespeed.ai/models/openai/sora-2/image-to-video"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                if (!modelForm.templateUrl) {
                                                    toast.error('请先输入模板参考链接');
                                                    return;
                                                }
                                                const config = getModelConfigByUrl(modelForm.templateUrl);
                                                if (config) {
                                                    setModelForm({
                                                        ...modelForm,
                                                        uiConfig: modelConfigToJson(config),
                                                        wavespeedModel: extractModelPathFromUrl(modelForm.templateUrl) || modelForm.wavespeedModel
                                                    });
                                                    toast.success('配置已自动获取！');
                                                } else {
                                                    toast.error('未找到该模型的预设配置，请手动配置');
                                                }
                                            }}
                                            className="border-purple-600 text-purple-400 hover:bg-purple-900/30"
                                        >
                                            <Wand2 className="w-4 h-4 mr-1" />
                                            自动获取
                                        </Button>
                                    </div>
                                    <p className="text-xs text-slate-500">
                                        输入 WaveSpeed 模型页面链接，点击"自动获取"按钮可自动填充配置
                                    </p>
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

                                {/* 额外参数配置 */}
                                <div className="space-y-2">
                                    <Label className="text-slate-300">额外参数</Label>
                                    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 space-y-3">
                                        {/* Duration 时长配置 */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="add-duration"
                                                    checked={(() => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : {};
                                                            return cfg.inputs?.some((i: any) => i.name === 'duration');
                                                        } catch { return false; }
                                                    })()}
                                                    onChange={(e) => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : { inputs: [], outputType: 'image' };
                                                            if (e.target.checked) {
                                                                cfg.inputs = cfg.inputs || [];
                                                                if (!cfg.inputs.some((i: any) => i.name === 'duration')) {
                                                                    cfg.inputs.push({
                                                                        name: 'duration',
                                                                        type: 'slider',
                                                                        label: '视频时长（秒）',
                                                                        min: 1,
                                                                        max: 10,
                                                                        step: 1,
                                                                        default: 4,
                                                                        required: false
                                                                    });
                                                                }
                                                            } else {
                                                                cfg.inputs = cfg.inputs?.filter((i: any) => i.name !== 'duration') || [];
                                                            }
                                                            setModelForm({ ...modelForm, uiConfig: JSON.stringify(cfg, null, 2) });
                                                        } catch { }
                                                    }}
                                                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500"
                                                />
                                                <label htmlFor="add-duration" className="text-sm text-white">时长 (duration)</label>
                                            </div>
                                            <span className="text-xs text-slate-500">滑块选择 1-10 秒</span>
                                        </div>

                                        {/* Aspect Ratio 宽高比配置 */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="add-aspect-ratio"
                                                    checked={(() => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : {};
                                                            return cfg.inputs?.some((i: any) => i.name === 'aspect_ratio');
                                                        } catch { return false; }
                                                    })()}
                                                    onChange={(e) => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : { inputs: [], outputType: 'image' };
                                                            if (e.target.checked) {
                                                                cfg.inputs = cfg.inputs || [];
                                                                if (!cfg.inputs.some((i: any) => i.name === 'aspect_ratio')) {
                                                                    cfg.inputs.push({
                                                                        name: 'aspect_ratio',
                                                                        type: 'select',
                                                                        label: '宽高比',
                                                                        options: [
                                                                            { value: '16:9', label: '16:9 横屏' },
                                                                            { value: '9:16', label: '9:16 竖屏' },
                                                                            { value: '1:1', label: '1:1 正方形' }
                                                                        ],
                                                                        default: '16:9',
                                                                        required: false
                                                                    });
                                                                }
                                                            } else {
                                                                cfg.inputs = cfg.inputs?.filter((i: any) => i.name !== 'aspect_ratio') || [];
                                                            }
                                                            setModelForm({ ...modelForm, uiConfig: JSON.stringify(cfg, null, 2) });
                                                        } catch { }
                                                    }}
                                                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500"
                                                />
                                                <label htmlFor="add-aspect-ratio" className="text-sm text-white">宽高比 (aspect_ratio)</label>
                                            </div>
                                            <span className="text-xs text-slate-500">下拉选择</span>
                                        </div>

                                        {/* Seed 随机种子配置 */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="add-seed"
                                                    checked={(() => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : {};
                                                            return cfg.inputs?.some((i: any) => i.name === 'seed');
                                                        } catch { return false; }
                                                    })()}
                                                    onChange={(e) => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : { inputs: [], outputType: 'image' };
                                                            if (e.target.checked) {
                                                                cfg.inputs = cfg.inputs || [];
                                                                if (!cfg.inputs.some((i: any) => i.name === 'seed')) {
                                                                    cfg.inputs.push({
                                                                        name: 'seed',
                                                                        type: 'number',
                                                                        label: '随机种子',
                                                                        placeholder: '留空随机',
                                                                        required: false
                                                                    });
                                                                }
                                                            } else {
                                                                cfg.inputs = cfg.inputs?.filter((i: any) => i.name !== 'seed') || [];
                                                            }
                                                            setModelForm({ ...modelForm, uiConfig: JSON.stringify(cfg, null, 2) });
                                                        } catch { }
                                                    }}
                                                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500"
                                                />
                                                <label htmlFor="add-seed" className="text-sm text-white">随机种子 (seed)</label>
                                            </div>
                                            <span className="text-xs text-slate-500">数字输入</span>
                                        </div>

                                        {/* CFG Scale 引导系数配置 */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="add-cfg-scale"
                                                    checked={(() => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : {};
                                                            return cfg.inputs?.some((i: any) => i.name === 'cfg_scale');
                                                        } catch { return false; }
                                                    })()}
                                                    onChange={(e) => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : { inputs: [], outputType: 'image' };
                                                            if (e.target.checked) {
                                                                cfg.inputs = cfg.inputs || [];
                                                                if (!cfg.inputs.some((i: any) => i.name === 'cfg_scale')) {
                                                                    cfg.inputs.push({
                                                                        name: 'cfg_scale',
                                                                        type: 'slider',
                                                                        label: '引导系数',
                                                                        min: 1,
                                                                        max: 20,
                                                                        step: 0.5,
                                                                        default: 7,
                                                                        required: false
                                                                    });
                                                                }
                                                            } else {
                                                                cfg.inputs = cfg.inputs?.filter((i: any) => i.name !== 'cfg_scale') || [];
                                                            }
                                                            setModelForm({ ...modelForm, uiConfig: JSON.stringify(cfg, null, 2) });
                                                        } catch { }
                                                    }}
                                                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500"
                                                />
                                                <label htmlFor="add-cfg-scale" className="text-sm text-white">引导系数 (cfg_scale)</label>
                                            </div>
                                            <span className="text-xs text-slate-500">滑块选择 1-20</span>
                                        </div>

                                        {/* 禁用安全检查器 */}
                                        <div className="flex items-center justify-between pt-2 border-t border-slate-700/50">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="add-disable-safety-checker"
                                                    checked={(() => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : {};
                                                            return cfg.inputs?.some((i: any) => i.name === 'enable_safety_checker');
                                                        } catch { return false; }
                                                    })()}
                                                    onChange={(e) => {
                                                        try {
                                                            const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : { inputs: [], outputType: 'image' };
                                                            if (e.target.checked) {
                                                                cfg.inputs = cfg.inputs || [];
                                                                if (!cfg.inputs.some((i: any) => i.name === 'enable_safety_checker')) {
                                                                    cfg.inputs.push({
                                                                        name: 'enable_safety_checker',
                                                                        type: 'checkbox',
                                                                        label: '启用安全检查器',
                                                                        default: true,
                                                                        description: '禁用后可生成无内容限制的视频/图片'
                                                                    });
                                                                }
                                                            } else {
                                                                cfg.inputs = cfg.inputs?.filter((i: any) => i.name !== 'enable_safety_checker') || [];
                                                            }
                                                            setModelForm({ ...modelForm, uiConfig: JSON.stringify(cfg, null, 2) });
                                                        } catch { }
                                                    }}
                                                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500"
                                                />
                                                <label htmlFor="add-disable-safety-checker" className="text-sm text-white">安全检查器 (enable_safety_checker)</label>
                                            </div>
                                            <span className="text-xs text-orange-400">⚠️ NSFW 支持</span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-500">
                                        勾选后会自动添加到界面配置中，可在下方 JSON 中调整详细参数
                                    </p>
                                </div>

                                {/* 时长定价配置 - 仅视频模型显示 */}
                                {(() => {
                                    try {
                                        const cfg = modelForm.uiConfig ? JSON.parse(modelForm.uiConfig) : {};
                                        const isVideo = cfg.outputType === 'video';
                                        const hasDuration = cfg.inputs?.some((i: any) => i.name === 'duration');
                                        const durationInput = cfg.inputs?.find((i: any) => i.name === 'duration');
                                        const durationOptions = durationInput?.options || [];

                                        if (!isVideo || !hasDuration || durationOptions.length === 0) return null;

                                        const durationPricing = cfg.durationPricing || { enabled: false, prices: {} };

                                        return (
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <Label className="text-slate-300">时长阶梯定价</Label>
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            id="enable-duration-pricing"
                                                            checked={durationPricing.enabled}
                                                            onChange={(e) => {
                                                                try {
                                                                    const newCfg = { ...cfg };
                                                                    newCfg.durationPricing = {
                                                                        ...durationPricing,
                                                                        enabled: e.target.checked
                                                                    };
                                                                    setModelForm({ ...modelForm, uiConfig: JSON.stringify(newCfg, null, 2) });
                                                                } catch { }
                                                            }}
                                                            className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500"
                                                        />
                                                        <label htmlFor="enable-duration-pricing" className="text-sm text-slate-400">
                                                            启用
                                                        </label>
                                                    </div>
                                                </div>

                                                {durationPricing.enabled && (
                                                    <div className="bg-slate-800/50 border border-purple-500/30 rounded-lg p-3 space-y-2">
                                                        <p className="text-xs text-purple-400 mb-2">
                                                            ✨ 为每个时长选项设置不同的价格（点数）
                                                        </p>
                                                        <div className="grid grid-cols-3 gap-2">
                                                            {durationOptions.map((opt: any) => (
                                                                <div key={opt.value} className="flex items-center gap-2">
                                                                    <span className="text-sm text-white min-w-[50px]">{opt.label}秒</span>
                                                                    <Input
                                                                        type="number"
                                                                        value={durationPricing.prices?.[opt.value] ?? ''}
                                                                        onChange={(e) => {
                                                                            try {
                                                                                const newCfg = { ...cfg };
                                                                                newCfg.durationPricing = {
                                                                                    ...durationPricing,
                                                                                    prices: {
                                                                                        ...durationPricing.prices,
                                                                                        [opt.value]: parseFloat(e.target.value) || 0
                                                                                    }
                                                                                };
                                                                                setModelForm({ ...modelForm, uiConfig: JSON.stringify(newCfg, null, 2) });
                                                                            } catch { }
                                                                        }}
                                                                        className="bg-slate-700 border-slate-600 text-white text-sm w-20 h-8"
                                                                        placeholder="点数"
                                                                        min="0"
                                                                    />
                                                                    <span className="text-xs text-slate-500">点</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <p className="text-xs text-slate-500 mt-2">
                                                            未填写时将使用模型的默认价格
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    } catch { return null; }
                                })()}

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
                    <DialogFooter className="flex-shrink-0 border-t border-slate-800 pt-4">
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

            {/* 快速新增预设模型弹窗 */}
            <Dialog open={showQuickAddDialog} onOpenChange={(open) => {
                setShowQuickAddDialog(open);
                if (!open) {
                    setQuickAddUrl("");
                    setQuickAddPrice("5");
                    setQuickAddGroupId("none");
                }
            }}>
                <DialogContent className="bg-slate-900 border-slate-800 max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-white flex items-center gap-2">
                            <Wand2 className="w-5 h-5 text-cyan-400" />
                            快速新增预设模型
                        </DialogTitle>
                        <DialogDescription>
                            输入 WaveSpeed 模型链接，自动获取配置并创建模型
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">WaveSpeed 模型链接 *</Label>
                            <Input
                                value={quickAddUrl}
                                onChange={(e) => setQuickAddUrl(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="https://wavespeed.ai/models/openai/sora-2/image-to-video"
                            />
                            <p className="text-xs text-slate-500">
                                从 wavespeed.ai 模型页面复制完整链接
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">价格（点/次）</Label>
                                <div className="relative">
                                    <Zap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                                    <Input
                                        type="number"
                                        value={quickAddPrice}
                                        onChange={(e) => setQuickAddPrice(e.target.value)}
                                        className="pl-10 bg-slate-800 border-slate-700 text-white"
                                        placeholder="5"
                                        min="0"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">所属分组</Label>
                                <Select value={quickAddGroupId} onValueChange={setQuickAddGroupId}>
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
                        </div>

                        {/* 配置预览 */}
                        {quickAddUrl && (() => {
                            const config = getModelConfigByUrl(quickAddUrl);
                            const modelPath = extractModelPathFromUrl(quickAddUrl);
                            if (config && modelPath) {
                                const modelId = modelPath.replace(/\//g, "-");
                                return (
                                    <div className="bg-slate-800/50 border border-green-500/30 rounded-lg p-4 space-y-2">
                                        <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
                                            <Sparkles className="w-4 h-4" />
                                            配置预览
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-sm">
                                            <div className="text-slate-400">模型 ID:</div>
                                            <div className="text-white font-mono text-xs">{modelId}</div>
                                            <div className="text-slate-400">API 路径:</div>
                                            <div className="text-cyan-400 font-mono text-xs">{modelPath}</div>
                                            <div className="text-slate-400">输入字段:</div>
                                            <div className="text-white text-xs">{config.inputs.map(i => i.name).join(", ")}</div>
                                            <div className="text-slate-400">输出类型:</div>
                                            <div className="text-white">{config.outputType === "video" ? "🎬 视频" : "🖼️ 图片"}</div>
                                        </div>
                                    </div>
                                );
                            } else if (quickAddUrl.length > 10) {
                                return (
                                    <div className="bg-slate-800/50 border border-orange-500/30 rounded-lg p-4">
                                        <p className="text-orange-400 text-sm">
                                            ⚠️ 未找到该模型的预设配置，请检查链接或使用普通新增功能
                                        </p>
                                    </div>
                                );
                            }
                            return null;
                        })()}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowQuickAddDialog(false)} className="border-slate-700 text-slate-300">
                            取消
                        </Button>
                        <Button
                            onClick={handleQuickAddModel}
                            disabled={quickAddLoading || !quickAddUrl || !getModelConfigByUrl(quickAddUrl)}
                            className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700"
                        >
                            {quickAddLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
                            创建模型
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
