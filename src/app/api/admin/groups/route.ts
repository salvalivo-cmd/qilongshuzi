import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 获取所有分组
export async function GET() {
    try {
        const groups = await prisma.modelGroup.findMany({
            orderBy: { sortOrder: "asc" },
            include: {
                _count: { select: { models: true } },
            },
        });

        return NextResponse.json({ groups });
    } catch (error) {
        console.error("获取分组列表错误:", error);
        return NextResponse.json({ error: "获取失败" }, { status: 500 });
    }
}

// 创建分组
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

        const { name, slug, icon, color, description } = await request.json();

        if (!name || !slug) {
            return NextResponse.json({ error: "名称和标识必填" }, { status: 400 });
        }

        // 获取最大排序值
        const maxSort = await prisma.modelGroup.aggregate({
            _max: { sortOrder: true },
        });

        const group = await prisma.modelGroup.create({
            data: {
                name,
                slug,
                icon,
                color,
                description,
                sortOrder: (maxSort._max.sortOrder || 0) + 1,
            },
        });

        // 刷新页面缓存
        revalidatePath("/models");

        return NextResponse.json({
            success: true,
            message: "创建成功",
            group,
        });
    } catch (error) {
        console.error("创建分组错误:", error);
        return NextResponse.json({ error: "创建失败" }, { status: 500 });
    }
}

// 更新分组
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

        const { id, name, slug, icon, color, description, isActive } = await request.json();

        if (!id) {
            return NextResponse.json({ error: "分组 ID 必填" }, { status: 400 });
        }

        const group = await prisma.modelGroup.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(slug !== undefined && { slug }),
                ...(icon !== undefined && { icon }),
                ...(color !== undefined && { color }),
                ...(description !== undefined && { description }),
                ...(isActive !== undefined && { isActive }),
            },
        });

        // 刷新页面缓存
        revalidatePath("/models");

        return NextResponse.json({
            success: true,
            message: "更新成功",
            group,
        });
    } catch (error) {
        console.error("更新分组错误:", error);
        return NextResponse.json({ error: "更新失败" }, { status: 500 });
    }
}

// 删除分组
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
            return NextResponse.json({ error: "分组 ID 必填" }, { status: 400 });
        }

        // 先将该分组下的模型设为无分组
        await prisma.aIModel.updateMany({
            where: { groupId: id },
            data: { groupId: null },
        });

        await prisma.modelGroup.delete({
            where: { id },
        });

        // 刷新页面缓存
        revalidatePath("/models");

        return NextResponse.json({
            success: true,
            message: "删除成功",
        });
    } catch (error) {
        console.error("删除分组错误:", error);
        return NextResponse.json({ error: "删除失败" }, { status: 500 });
    }
}
