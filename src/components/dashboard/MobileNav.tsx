"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Menu,
    X,
    LayoutDashboard,
    Images,
    CreditCard,
    Settings,
    Sparkles,
    LogOut,
    ChevronRight
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetClose
} from "@/components/ui/sheet";

interface MobileNavProps {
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

export function MobileNav({ user }: MobileNavProps) {
    const pathname = usePathname();

    return (
        <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-4 z-50">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-white">奇龙控制台</span>
            </div>

            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Menu className="w-6 h-6 text-white" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 border-white/10 w-80">
                    <div className="flex flex-col h-full bg-slate-950">
                        <div className="h-16 flex items-center px-6 border-b border-white/5">
                            <span className="font-bold text-lg text-white">导航菜单</span>
                        </div>

                        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
                            {MENU_ITEMS.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <SheetClose asChild key={item.href}>
                                        <Link href={item.href}>
                                            <div className={cn(
                                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                                                isActive
                                                    ? "bg-brand-purple/10 text-brand-purple border border-brand-purple/20"
                                                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                                            )}>
                                                <Icon className={cn("w-5 h-5", isActive ? "text-brand-purple" : "text-slate-500")} />
                                                <span className="font-medium">{item.name}</span>
                                            </div>
                                        </Link>
                                    </SheetClose>
                                )
                            })}
                        </div>

                        <div className="p-4 border-t border-white/5">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                <Avatar className="h-10 w-10 border border-white/10">
                                    <AvatarImage src={user.image || ""} />
                                    <AvatarFallback className="bg-brand-purple/20 text-brand-purple font-bold">
                                        {user.name?.[0]?.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-white truncate">{user.name || "User"}</p>
                                    <p className="text-xs text-brand-blue truncate">{user.level}</p>
                                </div>
                                <form action="/api/auth/signout" method="POST">
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                                        <LogOut className="w-4 h-4" />
                                    </Button>
                                </form>
                            </div>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
