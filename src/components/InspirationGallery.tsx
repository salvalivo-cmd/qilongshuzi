"use client";

import { Play, Heart } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const WORKS = [
    {
        id: 1,
        title: "赛博朋克 2077 风格少女",
        author: "AI 炼丹师",
        views: "12.5k",
        type: "IMAGINE",
        color: "from-pink-500 to-purple-500",
    },
    {
        id: 2,
        title: "洗发水爆款带货短视频",
        author: "带货王",
        views: "34.2k",
        type: "VIDEO",
        color: "from-green-400 to-emerald-600",
    },
    {
        id: 3,
        title: "微缩景观：雨中城市",
        author: "MacroLens",
        views: "8.9k",
        type: "IMAGINE",
        color: "from-blue-400 to-cyan-500",
    },
    {
        id: 4,
        title: "古风短剧第一集：穿越",
        author: "剧本杀手",
        views: "102k",
        type: "VIDEO",
        color: "from-purple-600 to-indigo-600",
    },
];

export function InspirationGallery() {
    return (
        <section className="py-20 relative z-10">
            <div className="container mx-auto px-4">
                <div className="flex items-end justify-between mb-12">
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-2">灵感画廊</h2>
                        <p className="text-muted-foreground">探索社区创作者的优秀作品</p>
                    </div>
                    <button className="text-sm text-brand-purple hover:text-white transition-colors">
                        查看更多 -&gt;
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {WORKS.map((work, i) => (
                        <div
                            key={work.id}
                            className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900 border border-white/5 cursor-pointer"
                        >
                            {/* Placeholder Gradient Background */}
                            <div
                                className={cn(
                                    "absolute inset-0 bg-gradient-to-br opacity-50 group-hover:opacity-70 transition-opacity duration-500",
                                    work.color
                                )}
                            />

                            {/* Overlay Content */}
                            <div className="absolute inset-0 p-6 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90">
                                <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/20 text-white backdrop-blur-sm">
                                            {work.type}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-white leading-tight mb-1">
                                        {work.title}
                                    </h3>
                                    <div className="flex items-center justify-between text-xs text-white/60">
                                        <span>@{work.author}</span>
                                        <div className="flex items-center gap-1">
                                            <Play className="w-3 h-3" /> {work.views}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Play Button (Centered) */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                                    <Play className="w-5 h-5 text-white fill-white" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
