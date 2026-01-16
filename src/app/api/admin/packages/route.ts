import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// 获取所有套餐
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

        const packages = await prisma.package.findMany({
            orderBy: { createdAt: "asc" },
        });

        return NextResponse.json({ packages });
    } catch (error) {
        console.error("获取套餐错误:", error);
        return NextResponse.json({ error: "获取失败" }, { status: 500 });
    }
}

// 更新套餐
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

        const { id, name, type, price, points, duration, benefits, isActive } = await request.json();

        if (!id) {
            return NextResponse.json({ error: "套餐 ID 必填" }, { status: 400 });
        }

        const pkg = await prisma.package.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(type !== undefined && { type }),
                ...(price !== undefined && { price }),
                ...(points !== undefined && { points }),
                ...(duration !== undefined && { duration }),
                ...(benefits !== undefined && { benefits }),
                ...(isActive !== undefined && { isActive }),
            },
        });

        // 刷新定价页面缓存
        revalidatePath("/pricing");

        return NextResponse.json({
            success: true,
            message: isActive !== undefined ? (isActive ? "套餐已启用" : "套餐已停用") : "更新成功",
            package: pkg,
        });
    } catch (error) {
        console.error("更新套餐错误:", error);
        return NextResponse.json({ error: "更新失败" }, { status: 500 });
    }
}

// 创建套餐
export async function POST(request: NextRequest) {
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

        const { name, type, price, points, duration, benefits } = await request.json();

        if (!name || !type || price === undefined) {
            return NextResponse.json({ error: "必填字段不完整" }, { status: 400 });
        }

        const pkg = await prisma.package.create({
            data: {
                name,
                type,
                price,
                points,
                duration,
                benefits,
            },
        });

        revalidatePath("/pricing");

        return NextResponse.json({
            success: true,
            message: "创建成功",
            package: pkg,
        });
    } catch (error) {
        console.error("创建套餐错误:", error);
        return NextResponse.json({ error: "创建失败" }, { status: 500 });
    }
}

// 删除套餐
export async function DELETE(request: NextRequest) {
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

        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "套餐 ID 必填" }, { status: 400 });
        }

        await prisma.package.delete({
            where: { id },
        });

        revalidatePath("/pricing");

        return NextResponse.json({
            success: true,
            message: "删除成功",
        });
    } catch (error) {
        console.error("删除套餐错误:", error);
        return NextResponse.json({ error: "删除失败" }, { status: 500 });
    }
}
