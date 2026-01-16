"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Sparkles, LogOut, User } from "lucide-react";

export function Navbar() {
    const router = useRouter();
    const { data: session } = useSession();

    const handleLogout = async () => {
        await signOut({ redirect: false });
        router.push("/");
    };

    return (
        <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                        灵犀智汇
                    </span>
                </Link>

                <div className="flex items-center gap-3">
                    {session ? (
                        <>
                            <Link href="/dashboard">
                                <Button variant="ghost" className="text-slate-300 hover:text-white">
                                    <User className="w-4 h-4 mr-2" />
                                    个人中心
                                </Button>
                            </Link>
                            <Button
                                variant="ghost"
                                onClick={handleLogout}
                                className="text-slate-400 hover:text-red-400"
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                退出
                            </Button>
                        </>
                    ) : (
                        <Link href="/login">
                            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                                登录使用
                            </Button>
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
