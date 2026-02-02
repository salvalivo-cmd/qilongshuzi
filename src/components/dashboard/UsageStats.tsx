"use client";

import { cn } from "@/lib/utils";
import { formatPoints } from "@/lib/helpers";
import {
    TrendingUp,
    Zap,
    Wallet,
    Activity
} from "lucide-react";

interface UsageStatsProps {
    balance: number;
    totalCalls: number;
    spent: number;
}

export function UsageStats({ balance, totalCalls, spent }: UsageStatsProps) {
    // Mock calculation for visual effect (Progress Circle)
    // Assuming a "healthy" balance baseline is 1000 for visual 100%
    const percentage = Math.min((balance / 1000) * 100, 100);
    const strokeDashoffset = 100 - percentage;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* 1. 余额卡片 - Circular Progress */}
            <div className="glass-panel rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                    <Wallet className="w-6 h-6 text-brand-green" />
                </div>

                <p className="text-sm text-slate-400 mb-1">可用算力</p>
                <div className="flex items-center gap-4 mt-2">
                    <div className="relative w-16 h-16 shrink-0">
                        {/* SVG Ring */}
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <path className="text-slate-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                            <path
                                className="text-brand-green transition-all duration-1000 ease-out"
                                strokeDasharray="100"
                                strokeDashoffset={strokeDashoffset}
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="4"
                                strokeLinecap="round"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-brand-green">
                            {Math.round(percentage)}%
                        </div>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-white tracking-tight">
                            {formatPoints(balance)}
                        </div>
                        <p className="text-xs text-brand-green mt-1 flex items-center">
                            <TrendingUp className="w-3 h-3 mr-1" /> 状态良好
                        </p>
                    </div>
                </div>
            </div>

            {/* 2. 消耗趋势 - Activity Line */}
            <div className="glass-panel rounded-2xl p-6 relative group">
                <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                    <Activity className="w-6 h-6 text-brand-purple" />
                </div>
                <p className="text-sm text-slate-400 mb-1">当月消耗</p>
                <div className="mt-2">
                    <div className="text-3xl font-bold text-white tracking-tight">
                        {spent} <span className="text-sm font-normal text-slate-500">CNY</span>
                    </div>
                    {/* Mock Visual Graph (CSS Bars) */}
                    <div className="flex items-end gap-1 h-8 mt-4">
                        {[30, 45, 20, 60, 40, 80, 50].map((h, i) => (
                            <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-brand-purple/20 rounded-t-sm group-hover:bg-brand-purple/50 transition-colors" />
                        ))}
                    </div>
                </div>
            </div>

            {/* 3. API 调用 - Zap */}
            <div className="glass-panel rounded-2xl p-6 relative group">
                <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                    <Zap className="w-6 h-6 text-brand-blue" />
                </div>
                <p className="text-sm text-slate-400 mb-1">模型调用次数</p>
                <div className="mt-2 flex items-baseline gap-2">
                    <div className="text-3xl font-bold text-white tracking-tight">
                        {totalCalls}
                    </div>
                    <span className="text-sm text-slate-500">次</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">GPT-4o</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">Claude 3</span>
                </div>
            </div>

        </div>
    );
}
