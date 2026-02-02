"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import {
    Sparkles,
    Zap,
    Briefcase,
    LucideIcon,
    Video,
    Image as ImageIcon,
    MessageSquare,
    Music,
    Brain
} from "lucide-react";

interface ModelGroup {
    id: string;
    name: string;
    icon: string | null;
}

interface FilterBarProps {
    groups: ModelGroup[];
}

const ICON_MAP: Record<string, LucideIcon> = {
    "Brain": Brain,
    "Image": ImageIcon,
    "Video": Video,
    "MessageSquare": MessageSquare,
    "Music": Music,
};

export function FilterBar({ groups }: FilterBarProps) {
    const searchParams = useSearchParams();
    const currentGroup = searchParams.get("group") || "all";

    return (
        <div className="w-full overflow-x-auto pb-4 scrollbar-hide">
            <div className="flex items-center gap-3">
                {/* 'All' Option */}
                <Link href="/models">
                    <div
                        className={cn(
                            "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap border",
                            currentGroup === "all"
                                ? "bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.4)]"
                                : "bg-white/5 text-slate-400 border-white/5 hover:bg-white/10 hover:text-white"
                        )}
                    >
                        <Sparkles className="w-4 h-4" />
                        全部模型
                    </div>
                </Link>

                {/* Dynamic Groups */}
                {groups.map((group) => {
                    const Icon = ICON_MAP[group.icon || "Brain"] || Brain;
                    const isActive = currentGroup === group.id;

                    return (
                        <Link key={group.id} href={`/models?group=${group.id}`}>
                            <div
                                className={cn(
                                    "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap border",
                                    isActive
                                        ? "bg-brand-purple text-white border-brand-purple shadow-[0_0_15px_var(--brand-purple)]"
                                        : "bg-white/5 text-slate-400 border-white/5 hover:bg-white/10 hover:text-white"
                                )}
                            >
                                <Icon className="w-4 h-4" />
                                {group.name}
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
