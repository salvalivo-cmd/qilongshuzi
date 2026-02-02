'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Download, Loader2, TrendingDown, Users, Receipt, Calculator } from 'lucide-react'
import { toast } from 'sonner'

interface ConsumptionRecord {
    id: string
    user: string
    phone: string
    memberLevel: number
    type: string
    amount: number
    description: string
    createdAt: string
}

interface Summary {
    totalAmount: number
    totalCount: number
    uniqueUsers: number
    avgConsumption: number
}

interface Pagination {
    page: number
    pageSize: number
    total: number
    totalPages: number
}

export function ConsumptionStats() {
    const [loading, setLoading] = useState(false)
    const [exporting, setExporting] = useState(false)
    const [summary, setSummary] = useState<Summary | null>(null)
    const [records, setRecords] = useState<ConsumptionRecord[]>([])
    const [pagination, setPagination] = useState<Pagination | null>(null)

    // 筛选条件
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [phone, setPhone] = useState('')
    const [type, setType] = useState('all')
    const [page, setPage] = useState(1)

    // 快捷日期设置
    const setQuickDate = (range: 'today' | 'week' | 'month') => {
        const today = new Date()
        const start = new Date()

        if (range === 'today') {
            start.setHours(0, 0, 0, 0)
        } else if (range === 'week') {
            start.setDate(today.getDate() - 7)
        } else if (range === 'month') {
            start.setMonth(today.getMonth() - 1)
        }

        setStartDate(start.toISOString().split('T')[0])
        setEndDate(today.toISOString().split('T')[0])
    }

    // 查询数据
    const fetchData = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (startDate) params.set('startDate', startDate)
            if (endDate) params.set('endDate', endDate)
            if (phone) params.set('phone', phone)
            if (type !== 'all') params.set('type', type)
            params.set('page', page.toString())

            const res = await fetch(`/api/lx-manage-z7x2/consumption?${params}`)
            const data = await res.json()

            if (res.ok) {
                setSummary(data.summary)
                setRecords(data.records)
                setPagination(data.pagination)
            } else {
                toast.error(data.error || '查询失败')
            }
        } catch (error) {
            toast.error('网络错误')
        } finally {
            setLoading(false)
        }
    }

    // 导出 CSV
    const exportCsv = async () => {
        setExporting(true)
        try {
            const params = new URLSearchParams()
            if (startDate) params.set('startDate', startDate)
            if (endDate) params.set('endDate', endDate)
            if (phone) params.set('phone', phone)
            if (type !== 'all') params.set('type', type)
            params.set('export', 'csv')

            const res = await fetch(`/api/lx-manage-z7x2/consumption?${params}`)

            if (res.ok) {
                const blob = await res.blob()
                const url = window.URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `consumption_${new Date().toISOString().split('T')[0]}.csv`
                document.body.appendChild(a)
                a.click()
                a.remove()
                window.URL.revokeObjectURL(url)
                toast.success('导出成功')
            } else {
                toast.error('导出失败')
            }
        } catch (error) {
            toast.error('导出失败')
        } finally {
            setExporting(false)
        }
    }

    // 初始加载
    useEffect(() => {
        fetchData()
    }, [page])

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleString('zh-CN')
    }

    return (
        <div className="space-y-6">
            {/* 筛选条件 */}
            <Card className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Search className="w-5 h-5 text-purple-400" />
                        消费查询条件
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">开始日期</Label>
                            <Input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">结束日期</Label>
                            <Input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">手机号</Label>
                            <Input
                                placeholder="输入手机号筛选"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">消费类型</Label>
                            <Select value={type} onValueChange={setType}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-700">
                                    <SelectItem value="all" className="text-white">全部</SelectItem>
                                    <SelectItem value="consume" className="text-white">模型调用</SelectItem>
                                    <SelectItem value="subscribe" className="text-white">会员订阅</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* 快捷日期 + 操作按钮 */}
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setQuickDate('today')}
                            className="border-slate-700 text-slate-300"
                        >
                            今日
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setQuickDate('week')}
                            className="border-slate-700 text-slate-300"
                        >
                            近7天
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setQuickDate('month')}
                            className="border-slate-700 text-slate-300"
                        >
                            近30天
                        </Button>
                        <div className="flex-1" />
                        <Button
                            onClick={fetchData}
                            disabled={loading}
                            className="bg-purple-600 hover:bg-purple-700"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Search className="w-4 h-4 mr-2" />}
                            查询
                        </Button>
                        <Button
                            variant="outline"
                            onClick={exportCsv}
                            disabled={exporting || !summary}
                            className="border-slate-700 text-slate-300"
                        >
                            {exporting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Download className="w-4 h-4 mr-2" />}
                            导出 CSV
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* 汇总统计 */}
            {summary && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">总消费金额</p>
                                    <p className="text-2xl font-bold text-red-400">¥{summary.totalAmount.toFixed(2)}</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                                    <TrendingDown className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">消费次数</p>
                                    <p className="text-2xl font-bold text-white">{summary.totalCount}</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                                    <Receipt className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">消费用户数</p>
                                    <p className="text-2xl font-bold text-white">{summary.uniqueUsers}</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                                    <Users className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">人均消费</p>
                                    <p className="text-2xl font-bold text-purple-400">¥{summary.avgConsumption.toFixed(2)}</p>
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                    <Calculator className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* 消费明细 */}
            <Card className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                    <CardTitle className="text-white">消费明细</CardTitle>
                    <CardDescription>
                        {pagination ? `共 ${pagination.total} 条记录` : '暂无数据'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-800">
                                            <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">用户</th>
                                            <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">手机号</th>
                                            <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">类型</th>
                                            <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">金额</th>
                                            <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">描述</th>
                                            <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">时间</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {records.map((record) => (
                                            <tr key={record.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                                                <td className="py-3 px-4 text-white">{record.user}</td>
                                                <td className="py-3 px-4 text-slate-300">{record.phone}</td>
                                                <td className="py-3 px-4">
                                                    <Badge className={
                                                        record.type === 'consume'
                                                            ? 'bg-blue-500/20 text-blue-400'
                                                            : 'bg-purple-500/20 text-purple-400'
                                                    }>
                                                        {record.type === 'consume' ? '模型调用' : '会员订阅'}
                                                    </Badge>
                                                </td>
                                                <td className="py-3 px-4 text-red-400 font-medium">
                                                    -¥{record.amount.toFixed(2)}
                                                </td>
                                                <td className="py-3 px-4 text-slate-300 max-w-[200px] truncate">
                                                    {record.description || '-'}
                                                </td>
                                                <td className="py-3 px-4 text-slate-400 text-sm">
                                                    {formatDate(record.createdAt)}
                                                </td>
                                            </tr>
                                        ))}
                                        {records.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="py-12 text-center text-slate-500">
                                                    暂无消费记录
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* 分页 */}
                            {pagination && pagination.totalPages > 1 && (
                                <div className="flex items-center justify-center gap-2 mt-4">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={page <= 1}
                                        onClick={() => setPage(page - 1)}
                                        className="border-slate-700 text-slate-300"
                                    >
                                        上一页
                                    </Button>
                                    <span className="text-slate-400 text-sm">
                                        {page} / {pagination.totalPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={page >= pagination.totalPages}
                                        onClick={() => setPage(page + 1)}
                                        className="border-slate-700 text-slate-300"
                                    >
                                        下一页
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
