"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, RefreshCw, Copy } from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface InvitationCode {
    id: string;
    code: string;
    isUsed: boolean;
    usedByUserId: string | null;
    createdAt: string;
}

export default function InvitationCodesPage() {
    const [codes, setCodes] = useState<InvitationCode[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchCodes = async (p = 1) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/invitation-codes?page=${p}`);
            const data = await res.json();
            if (res.ok) {
                setCodes(data.codes);
                setTotalPages(data.totalPages);
                setPage(data.currentPage);
            } else {
                toast.error("加载失败");
            }
        } catch (error) {
            toast.error("网络错误");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCodes();
    }, []);

    const generateCodes = async (count: number) => {
        setGenerating(true);
        try {
            const res = await fetch("/api/admin/invitation-codes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ count }),
            });
            const data = await res.json();
            if (res.ok) {
                toast.success(`成功生成 ${data.count} 个邀请码`);
                fetchCodes(1); // Refresh to first page
            } else {
                toast.error(data.error);
            }
        } catch (error) {
            toast.error("生成失败");
        } finally {
            setGenerating(false);
        }
    };

    const copyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        toast.success("已复制到剪贴板");
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">邀请码管理</h1>
                    <p className="text-slate-400">生成和管理注册邀请码</p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={() => fetchCodes(page)} variant="outline" size="sm">
                        <RefreshCw className="w-4 h-4 mr-2" />
                        刷新
                    </Button>
                    <Button onClick={() => generateCodes(1)} disabled={generating} className="bg-brand-purple hover:bg-brand-purple/90">
                        {generating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                        生成 1 个
                    </Button>
                    <Button onClick={() => generateCodes(5)} disabled={generating} variant="secondary">
                        <Plus className="w-4 h-4 mr-2" />
                        生成 5 个
                    </Button>
                </div>
            </div>

            <Card className="bg-slate-900/50 border-white/10">
                <CardHeader>
                    <CardTitle className="text-lg font-medium text-white">邀请码列表</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center p-8">
                            <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
                        </div>
                    ) : (
                        <div className="rounded-md border border-white/10">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-white/10 hover:bg-white/5">
                                        <TableHead className="text-slate-400">邀请码</TableHead>
                                        <TableHead className="text-slate-400">状态</TableHead>
                                        <TableHead className="text-slate-400">使用者 ID</TableHead>
                                        <TableHead className="text-slate-400">创建时间</TableHead>
                                        <TableHead className="text-right text-slate-400">操作</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {codes.map((code) => (
                                        <TableRow key={code.id} className="border-white/10 hover:bg-white/5">
                                            <TableCell className="font-mono text-base font-medium text-white">
                                                {code.code}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={code.isUsed ? "secondary" : "default"}
                                                    className={code.isUsed ? "bg-slate-800 text-slate-400" : "bg-green-500/10 text-green-500 hover:bg-green-500/20"}
                                                >
                                                    {code.isUsed ? "已使用" : "未使用"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-slate-400 text-sm">
                                                {code.usedByUserId || "-"}
                                            </TableCell>
                                            <TableCell className="text-slate-400 text-sm">
                                                {formatDate(new Date(code.createdAt))}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => copyCode(code.code)}
                                                    className="hover:bg-white/10 text-slate-400 hover:text-white"
                                                >
                                                    <Copy className="w-4 h-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}

                    {/* Simple Pagination */}
                    <div className="flex items-center justify-center gap-2 mt-4">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1}
                            onClick={() => fetchCodes(page - 1)}
                        >
                            上一页
                        </Button>
                        <span className="text-sm text-slate-400">
                            第 {page} / {totalPages} 页
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page >= totalPages}
                            onClick={() => fetchCodes(page + 1)}
                        >
                            下一页
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
