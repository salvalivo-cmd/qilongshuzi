"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    LayoutDashboard,
    Users,
    Brain,
    Key,
    Database,
    Settings,
    ShieldAlert,
    LogOut,
    ChevronRight,
    Ticket
} from "lucide-react";

// Admin Routes with 'Command Red' Theme
const MENU_ITEMS = [
    { name: "控制台监控", href: "/lx-manage-z7x2", icon: LayoutDashboard },
    { name: "用户管理", href: "/lx-manage-z7x2/users", icon: Users },
    { name: "模型配置", href: "/lx-manage-z7x2/models", icon: Brain },
    { name: "密钥池", href: "/lx-manage-z7x2/api-keys", icon: Key },
    { name: "邀请码管理", href: "/lx-manage-z7x2/invitations", icon: Ticket },
    { name: "套餐管理", href: "/lx-manage-z7x2/packages", icon: Database },
    { name: "系统设置", href: "/lx-manage-z7x2/settings", icon: Settings },
];

export function AdminSidebar() {
    const pathname = usePathname();

    return (
        <div className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-red-900/20 bg-slate-950/80 backdrop-blur-xl z-50">
            {/* 1. Header Area - Red Accent */}
            <div className="h-20 flex items-center px-6 border-b border-red-900/20 bg-red-950/10">
                <Link href="/lx-manage-z7x2" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                        <ShieldAlert className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-lg text-white group-hover:text-red-400 transition-colors">
                        系统管理员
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
                                    ? "bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_10px_rgba(220,38,38,0.1)]"
                                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                            )}>
                                <Icon className={cn("w-5 h-5", isActive ? "text-red-400" : "text-slate-500 group-hover:text-white")} />
                                <span className="font-medium">{item.name}</span>
                                {isActive && <ChevronRight className="w-4 h-4 ml-auto text-red-500/50" />}
                            </div>
                        </Link>
                    )
                })}
            </div>

            {/* 3. Footer */}
            <div className="p-4 border-t border-red-900/20">
                <Link href="/">
                    <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-white hover:bg-white/5">
                        <LogOut className="w-4 h-4 mr-2" />
                        返回前台
                    </Button>
                </Link>
            </div>
        </div>
    );
}
