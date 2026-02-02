import { cn } from "@/lib/utils";
import Link from "next/link";
import React from "react";

interface FeatureCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    href: string;
    colorVar: string; // e.g. "var(--brand-green)"
    glowClass: string; // e.g. "glow-green"
    className?: string;
}

export function FeatureCard({
    title,
    description,
    icon,
    href,
    colorVar,
    glowClass,
    className,
}: FeatureCardProps) {
    return (
        <Link
            href={href}
            className={cn(
                "group relative flex flex-col justify-between p-8 rounded-3xl overflow-hidden transition-all duration-500",
                "bg-card/40 border border-white/5 backdrop-blur-xl",
                "hover:scale-[1.02] hover:-translate-y-1 hover:border-white/20",
                glowClass,
                className
            )}
        >
            {/* Background Gradient Blob */}
            <div
                className="absolute -right-20 -top-20 w-64 h-64 rounded-full blur-[100px] opacity-0 group-hover:opacity-20 transition-opacity duration-700"
                style={{ backgroundColor: colorVar }}
            />

            {/* Content */}
            <div className="relative z-10 space-y-4">
                <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/10 bg-white/5 backdrop-blur-md group-hover:scale-110 transition-transform duration-300"
                >
                    {icon}
                </div>

                <div>
                    <h3 className="text-2xl font-bold text-white mb-2 tracking-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/80 transition-colors">
                        {title}
                    </h3>
                    <p className="text-muted-foreground font-medium leading-relaxed group-hover:text-slate-300 transition-colors">
                        {description}
                    </p>
                </div>
            </div>

            {/* Button-like CTA at bottom */}
            <div className="relative z-10 mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                <span className="text-sm font-semibold text-white/60 group-hover:text-white transition-colors">
                    立即开始
                </span>
                <div
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 group-hover:bg-white/20 transition-colors"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ color: colorVar }}
                    >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                    </svg>
                </div>
            </div>
        </Link>
    );
}
