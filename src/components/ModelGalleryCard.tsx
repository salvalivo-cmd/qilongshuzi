"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
    Sparkles,
    Zap,
    Star,
    Play,
    ArrowRight,
    LucideIcon,
    ShoppingBag,
    Clapperboard,
    Palette,
    MessageSquare,
    Music,
    Video,
    Brain,
    Code2
} from "lucide-react";

// 映射图标
const ICON_MAP: Record<string, LucideIcon> = {
    "Brain": Brain,
    "MessageSquare": MessageSquare,
    "Image": Palette,
    "Code2": Code2,
    "Video": Video,
    "Music": Music,
};

interface ModelGalleryCardProps {
    model: {
        id: string;
        name: string;
        description: string | null;
        icon: string | null;
        color: string | null;
        pricePerCall: number;
        isHot: boolean;
        features: string | null;
    };
}

export function ModelGalleryCard({ model }: ModelGalleryCardProps) {
    const Icon = ICON_MAP[model.icon || "Brain"] || Brain;
    const features = model.features ? JSON.parse(model.features) : [];

    // 提取颜色用于背景 (简单处理)
    // 假设 color 格式如 "from-purple-500 to-blue-500"
    // 我们将其转换为 CSS 变量以便在 style 中使用，或者直接用 tailwind 类
    const gradientClass = model.color || "from-brand-purple to-brand-blue";

    return (
        <div className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-white/5 hover:border-white/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">

            {/* 1. Upper Visual Area (Cover) */}
            <div className={cn("relative h-48 w-full overflow-hidden bg-gradient-to-br", gradientClass)}>
                {/* Animated Background Elements */}
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] animate-[spin_20s_linear_infinite] opacity-50 bg-[radial-gradient(circle,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />
                </div>

                {/* Giant Icon as Watermark */}
                <Icon className="absolute -right-6 -bottom-6 w-32 h-32 text-white/10 rotate-12 group-hover:rotate-0 group-hover:scale-110 transition-transform duration-500" />

                {/* Floating Quick Action */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-sm">
                    <Link href={`/models/${model.id}`}>
                        <Button className="rounded-full bg-white text-black hover:bg-white/90 font-bold px-6 py-4 shadow-[0_0_20px_rgba(255,255,255,0.3)] transform transition hover:scale-105">
                            <Play className="w-4 h-4 mr-2 fill-black" />
                            立即运行
                        </Button>
                    </Link>
                </div>

                {/* Hot Badge */}
                {model.isHot && (
                    <div className="absolute top-3 left-3">
                        <Badge className="bg-red-500/80 text-white backdrop-blur-md border-transparent flex gap-1">
                            <Star className="w-3 h-3 fill-white" /> 热门
                        </Badge>
                    </div>
                )}

                {/* Price Badge */}
                <div className="absolute top-3 right-3">
                    <Badge variant="secondary" className="bg-black/40 backdrop-blur-md text-white border-white/10">
                        <Zap className="w-3 h-3 mr-1 text-yellow-400" />
                        {model.pricePerCall} 点
                    </Badge>
                </div>
            </div>

            {/* 2. Lower Content Area (Glass) */}
            <div className="p-5 bg-card/60 backdrop-blur-xl relative">
                <div className="flex items-start justify-between mb-2">
                    <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-brand-purple transition-colors">
                            {model.name}
                        </h3>
                        <div className="flex flex-wrap gap-1 mt-2">
                            {features.slice(0, 2).map((feat: string, i: number) => (
                                <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">
                                    {feat}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Mini Icon */}
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-brand-purple/20 group-hover:border-brand-purple/50 transition-colors">
                        <Icon className="w-4 h-4 text-white" />
                    </div>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2 mt-3 h-10 leading-relaxed">
                    {model.description}
                </p>
            </div>
        </div>
    );
}
