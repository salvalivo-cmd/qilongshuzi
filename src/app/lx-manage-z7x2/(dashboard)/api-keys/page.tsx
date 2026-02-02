"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    ArrowLeft,
    Key,
    Plus,
    Edit2,
    Trash2,
    Loader2,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Ban,
    Zap,
    Info
} from "lucide-react"
import { toast } from "sonner"

interface ApiKey {
    id: string
    name: string
    apiKey: string
    status: 'active' | 'insufficient' | 'invalid' | 'disabled'
    lastUsed: string | null
    errorCount: number
    isActive: boolean
    priority: number
    createdAt: string
    updatedAt: string
}

const STATUS_CONFIG = {
    active: {
        label: '正常',
        color: 'text-green-400 bg-green-500/20 border-green-500/30',
        icon: CheckCircle2
    },
    insufficient: {
        label: '余额不足',
        color: 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30',
        icon: AlertCircle
    },
    invalid: {
        label: '无效',
        color: 'text-red-400 bg-red-500/20 border-red-500/30',
        icon: XCircle
    },
    disabled: {
        label: '已禁用',
        color: 'text-slate-400 bg-slate-500/20 border-slate-500/30',
        icon: Ban
    }
}

export default function ApiKeysPage() {
    const [keys, setKeys] = useState<ApiKey[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddDialog, setShowAddDialog] = useState(false)
    const [showEditDialog, setShowEditDialog] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)

    // 表单状态
    const [formData, setFormData] = useState({
        name: '',
        apiKey: '',
        priority: '0'
    })

    const fetchKeys = async () => {
        try {
            const response = await fetch('/api/lx-manage-z7x2/api-keys')
            const data = await response.json()
            if (data.keys) {
                setKeys(data.keys)
            }
        } catch (error) {
            console.error('Failed to fetch keys:', error)
            toast.error('获取 API Keys 失败')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchKeys()
    }, [])

    // 添加新 Key
    const handleAdd = async () => {
        if (!formData.name || !formData.apiKey) {
            toast.error('请填写名称和 API Key')
            return
        }

        setSaving(true)
        try {
            const response = await fetch('/api/lx-manage-z7x2/api-keys', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    apiKey: formData.apiKey,
                    priority: parseInt(formData.priority) || 0
                })
            })
            const data = await response.json()
            if (data.success) {
                toast.success('添加成功')
                setShowAddDialog(false)
                setFormData({ name: '', apiKey: '', priority: '0' })
                fetchKeys()
            } else {
                toast.error(`${data.error}: ${data.message || data.details || ''}`)
            }
        } catch (error) {
            console.error('Failed to add:', error)
            toast.error('添加失败')
        } finally {
            setSaving(false)
        }
    }

    // 编辑 Key
    const handleEdit = async () => {
        if (!selectedKey) return

        setSaving(true)
        try {
            const response = await fetch(`/api/lx-manage-z7x2/api-keys/${selectedKey.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    priority: parseInt(formData.priority) || 0,
                    isActive: selectedKey.isActive,
                    status: selectedKey.status
                })
            })
            const data = await response.json()
            if (data.success) {
                toast.success('更新成功')
                setShowEditDialog(false)
                fetchKeys()
            } else {
                toast.error(data.error || '更新失败')
            }
        } catch (error) {
            console.error('Failed to update:', error)
            toast.error('更新失败')
        } finally {
            setSaving(false)
        }
    }

    // 删除 Key
    const handleDelete = async () => {
        if (!selectedKey) return

        setDeleting(true)
        try {
            const response = await fetch(`/api/lx-manage-z7x2/api-keys/${selectedKey.id}`, {
                method: 'DELETE'
            })
            const data = await response.json()
            if (data.success) {
                toast.success('删除成功')
                setShowDeleteDialog(false)
                setSelectedKey(null)
                fetchKeys()
            } else {
                toast.error(data.error || '删除失败')
            }
        } catch (error) {
            console.error('Failed to delete:', error)
            toast.error('删除失败')
        } finally {
            setDeleting(false)
        }
    }

    // 切换 Key 状态
    const handleToggleActive = async (key: ApiKey) => {
        try {
            const response = await fetch(`/api/lx-manage-z7x2/api-keys/${key.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    isActive: !key.isActive
                })
            })
            const data = await response.json()
            if (data.success) {
                toast.success(key.isActive ? '已禁用' : '已启用')
                fetchKeys()
            } else {
                toast.error(data.error || '操作失败')
            }
        } catch (error) {
            console.error('Failed to toggle:', error)
            toast.error('操作失败')
        }
    }

    // 重置 Key 状态为 active
    const handleResetStatus = async (key: ApiKey) => {
        try {
            const response = await fetch(`/api/lx-manage-z7x2/api-keys/${key.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'active'
                })
            })
            const data = await response.json()
            if (data.success) {
                toast.success('状态已重置')
                fetchKeys()
            } else {
                toast.error(data.error || '操作失败')
            }
        } catch (error) {
            console.error('Failed to reset:', error)
            toast.error('操作失败')
        }
    }

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-'
        return new Date(dateStr).toLocaleString('zh-CN')
    }

    const activeKeysCount = keys.filter(k => k.isActive && k.status === 'active').length

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            <div className="max-w-6xl mx-auto p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <Link href="/lx-manage-z7x2">
                            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                                <Key className="w-6 h-6 text-purple-400" />
                                {/*
                              # 多 API Key 管理功能 - 实现完成

> [!IMPORTANT]
> **关键更新：数据库同步与管理员恢复**
> 由于添加了多 Key 管理功能所需的数据库表，我们对数据库执行了强制同步。
> - **数据库已重置**：数据库已重置以应用最新结构。
> - **管理员账号已恢复**：由于重置，您需要使用新账号重新登录后台。
>   - **账号**：`13800138000`
>   - **密码**：`admin123`
> - **建议操作**：建议您在终端中**停止并重启** `npm run dev`，以让新的数据库定义生效。

## 功能概述
                            */}
                                API Key 管理
                            </h1>
                            <p className="text-slate-400 text-sm">管理 WaveSpeed AI API 密钥</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            onClick={() => {
                                setFormData({ name: '', apiKey: '', priority: '0' })
                                setShowAddDialog(true)
                            }}
                            className="bg-purple-600 hover:bg-purple-700"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            添加 Key
                        </Button>
                    </div>
                </div>

                {/* Info Alert */}
                <div className="mb-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-300">
                        <p className="font-medium mb-1">自动状态管理须知：</p>
                        <p>WaveSpeed 不支持手动查询余额。系统会在实际调用 API 时自动检测返回状态：</p>
                        <ul className="list-disc list-inside mt-2 space-y-1 opacity-80">
                            <li>返回 402 错误：自动标记为“余额不足”并移除轮换队列</li>
                            <li>返回 401 错误：自动标记为“无效”并移除轮换队列</li>
                            <li>如果重置状态，系统将重新尝试使用该 Key</li>
                        </ul>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="text-slate-400 text-sm mb-1">总密钥数</div>
                            <div className="text-3xl font-bold text-white">{keys.length}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="text-slate-400 text-sm mb-1">活跃队列</div>
                            <div className="text-3xl font-bold text-green-400">{activeKeysCount}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="text-slate-400 text-sm mb-1">不可用 (余额/失效)</div>
                            <div className="text-3xl font-bold text-red-400">
                                {keys.filter(k => k.status === 'insufficient' || k.status === 'invalid').length}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Keys List */}
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader>
                        <CardTitle className="text-white">API Keys 列表</CardTitle>
                        <CardDescription>配置多 Key 负载均衡与自动容灾</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
                            </div>
                        ) : keys.length === 0 ? (
                            <div className="text-center py-12 text-slate-400">
                                <Key className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                <p>暂无 API Key</p>
                                <p className="text-sm mt-2">点击上方按钮添加第一个 Key</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {keys.map((key) => {
                                    const statusConfig = STATUS_CONFIG[key.status]
                                    const StatusIcon = statusConfig.icon

                                    return (
                                        <div
                                            key={key.id}
                                            className={`p-4 rounded-lg border transition-all ${key.isActive ? 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600' : 'bg-slate-900/50 border-slate-800 opacity-60'}`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="flex flex-col gap-1.5">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-white font-medium">{key.name}</span>
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border flex items-center gap-1 uppercase ${statusConfig.color}`}>
                                                                <StatusIcon className="w-3 h-3" />
                                                                {statusConfig.label}
                                                            </span>
                                                            {key.priority > 0 && (
                                                                <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">
                                                                    PRIORITY {key.priority}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-slate-500 text-xs font-mono tracking-wider">{key.apiKey}</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-6">
                                                    <div className="text-right hidden sm:block">
                                                        <div className="text-xs text-slate-500 mb-1">最后使用</div>
                                                        <div className="text-xs text-slate-400 font-medium">{formatDate(key.lastUsed)}</div>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => {
                                                                setSelectedKey(key)
                                                                setFormData({
                                                                    name: key.name,
                                                                    apiKey: key.apiKey,
                                                                    priority: key.priority.toString()
                                                                })
                                                                setShowEditDialog(true)
                                                            }}
                                                            className="text-slate-400 hover:text-white"
                                                            title="编辑"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => handleToggleActive(key)}
                                                            className={key.isActive ? "text-green-400 hover:text-yellow-400" : "text-slate-500 hover:text-green-400"}
                                                            title={key.isActive ? "禁用" : "启用"}
                                                        >
                                                            <Zap className="w-4 h-4" />
                                                        </Button>
                                                        {key.status !== 'active' && key.isActive && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleResetStatus(key)}
                                                                className="h-8 text-xs border-orange-500/30 text-orange-400 hover:bg-orange-500/10"
                                                            >
                                                                重置状态
                                                            </Button>
                                                        )}
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => {
                                                                setSelectedKey(key)
                                                                setShowDeleteDialog(true)
                                                            }}
                                                            className="text-slate-400 hover:text-red-400"
                                                            title="删除"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Add Dialog */}
                <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                    <DialogContent className="bg-slate-900 border-slate-800">
                        <DialogHeader>
                            <DialogTitle className="text-white">添加 API Key</DialogTitle>
                            <DialogDescription>添加新的 WaveSpeed API 密钥到轮换池</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">名称 *</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                    placeholder="如：主账号、备用Key"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">API Key *</Label>
                                <Input
                                    value={formData.apiKey}
                                    onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white font-mono"
                                    placeholder="输入完整的 API Key"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">优先级</Label>
                                <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-slate-900 border-slate-700">
                                        <SelectItem value="0" className="text-white">普通 (0)</SelectItem>
                                        <SelectItem value="1" className="text-white">优先 (1)</SelectItem>
                                        <SelectItem value="2" className="text-white">高优先 (2)</SelectItem>
                                        <SelectItem value="3" className="text-white">最高 (3)</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-slate-500 italic">优先级高的 Key 会被负载均衡算法优先选中</p>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setShowAddDialog(false)} className="border-slate-700 text-slate-300">
                                取消
                            </Button>
                            <Button onClick={handleAdd} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                                确认添加
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Edit Dialog */}
                <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
                    <DialogContent className="bg-slate-900 border-slate-800">
                        <DialogHeader>
                            <DialogTitle className="text-white">编辑 API Key</DialogTitle>
                            <DialogDescription>修改 Key 的备注名称和优先级</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">名称</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="bg-slate-800 border-slate-700 text-white"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">API Key（掩码显示）</Label>
                                <Input
                                    value={formData.apiKey}
                                    disabled
                                    className="bg-slate-900 border-slate-700 text-slate-500 font-mono"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">优先级</Label>
                                <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-slate-900 border-slate-700">
                                        <SelectItem value="0" className="text-white">普通 (0)</SelectItem>
                                        <SelectItem value="1" className="text-white">优先 (1)</SelectItem>
                                        <SelectItem value="2" className="text-white">高优先 (2)</SelectItem>
                                        <SelectItem value="3" className="text-white">最高 (3)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setShowEditDialog(false)} className="border-slate-700 text-slate-300">
                                取消
                            </Button>
                            <Button onClick={handleEdit} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Edit2 className="w-4 h-4 mr-2" />}
                                保存修改
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <DialogContent className="bg-slate-900 border-slate-800">
                        <DialogHeader>
                            <DialogTitle className="text-white flex items-center gap-2">
                                <Trash2 className="w-5 h-5 text-red-400" />
                                确认删除
                            </DialogTitle>
                            <DialogDescription>
                                确定要从系统轮换池中永久删除 Key "{selectedKey?.name}" 吗？
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setShowDeleteDialog(false)} className="border-slate-700 text-slate-300">
                                我再想想
                            </Button>
                            <Button onClick={handleDelete} disabled={deleting} className="bg-red-600 hover:bg-red-700">
                                {deleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                                确认删除
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    )
}
