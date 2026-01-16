import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 获取系统设置
export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({ error: "请先登录" }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
        });

        if (!user || user.role !== "admin") {
            return NextResponse.json({ error: "无权访问" }, { status: 403 });
        }

        const settings = await prisma.systemSetting.findMany({
            orderBy: { key: "asc" },
        });

        // 处理加密字段，只返回是否已设置
        const safeSettings = settings.map(s => ({
            ...s,
            value: s.encrypted ? (s.value ? "********" : "") : s.value,
            hasValue: !!s.value,
        }));

        return NextResponse.json({ settings: safeSettings });
    } catch (error) {
        console.error("获取系统设置错误:", error);
        return NextResponse.json({ error: "获取失败" }, { status: 500 });
    }
}

// 更新系统设置
export async function PUT(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({ error: "请先登录" }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
        });

        if (!user || user.role !== "admin") {
            return NextResponse.json({ error: "无权操作" }, { status: 403 });
        }

        const { key, value, label, encrypted } = await request.json();

        if (!key) {
            return NextResponse.json({ error: "设置键名必填" }, { status: 400 });
        }

        const setting = await prisma.systemSetting.upsert({
            where: { key },
            update: { value, label, encrypted },
            create: { key, value, label, encrypted: encrypted || false },
        });

        return NextResponse.json({
            success: true,
            message: "保存成功",
            setting: {
                ...setting,
                value: setting.encrypted ? "********" : setting.value,
            },
        });
    } catch (error) {
        console.error("更新系统设置错误:", error);
        return NextResponse.json({ error: "保存失败" }, { status: 500 });
    }
}
