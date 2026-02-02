"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    LayoutDashboard,
    Images,
    CreditCard,
    Settings,
    Sparkles,
    LogOut,
    ChevronRight,
    User
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface SidebarProps {
    user: {
        name?: string | null;
        email?: string | null;
        image?: string | null;
        level?: string;
    };
}

const MENU_ITEMS = [
    { name: "概览", href: "/dashboard", icon: LayoutDashboard },
    { name: "创作历史", href: "/dashboard/history", icon: Images },
    { name: "账单明细", href: "/dashboard/transactions", icon: CreditCard },
    { name: "账户设置", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar({ user }: SidebarProps) {
    const pathname = usePathname();

    return (
        <div className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-white/5 bg-slate-950/50 backdrop-blur-xl z-50">
            {/* 1. Header Area */}
            <div className="h-20 flex items-center px-6 border-b border-white/5">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-lg text-white group-hover:text-brand-purple transition-colors">
                        奇龙控制台
                    </span>
                </Link>
            </div>

            {/* 2. Menu Items */}
            <div className="flex-1 py-8 px-4 space-y-1">
                {MENU_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                        <Link key={item.href} href={item.href}>
                            <div className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group",
                                isActive
                                    ? "bg-brand-purple/10 text-brand-purple border border-brand-purple/20"
                                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                            )}>
                                <Icon className={cn("w-5 h-5", isActive ? "text-brand-purple" : "text-slate-500 group-hover:text-white")} />
                                <span className="font-medium">{item.name}</span>
                                {isActive && <ChevronRight className="w-4 h-4 ml-auto text-brand-purple/50" />}
                            </div>
                        </Link>
                    )
                })}
            </div>

            {/* 3. User Profile Footer */}
            <div className="p-4 border-t border-white/5">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                    <Avatar className="h-10 w-10 border border-white/10">
                        <AvatarImage src={user.image || ""} />
                        <AvatarFallback className="bg-brand-purple/20 text-brand-purple font-bold">
                            {user.name?.[0]?.toUpperCase() || <User className="w-4 h-4" />}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{user.name || "User"}</p>
                        <p className="text-xs text-brand-blue truncate">{user.level || "Free Plan"}</p>
                    </div>
                    <form action="/api/auth/signout" method="POST">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-400 hover:bg-red-500/10">
                            <LogOut className="w-4 h-4" />
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}
