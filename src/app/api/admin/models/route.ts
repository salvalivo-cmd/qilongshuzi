import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// 获取所有模型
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

        const models = await prisma.aIModel.findMany({
            orderBy: { sortOrder: "asc" },
            include: { group: true },
        });

        return NextResponse.json({ models });
    } catch (error) {
        console.error("获取模型列表错误:", error);
        return NextResponse.json({ error: "获取失败" }, { status: 500 });
    }
}

// 更新模型定价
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

        const { id, pricePerCall, isActive, groupId, wavespeedModel, templateUrl, uiConfig, enableBase64Output } = await request.json();

        if (!id) {
            return NextResponse.json({ error: "模型 ID 必填" }, { status: 400 });
        }

        const model = await prisma.aIModel.update({
            where: { id },
            data: {
                ...(pricePerCall !== undefined && { pricePerCall }),
                ...(isActive !== undefined && { isActive }),
                ...(groupId !== undefined && { groupId }),
                ...(wavespeedModel !== undefined && { wavespeedModel }),
                ...(templateUrl !== undefined && { templateUrl }),
                ...(uiConfig !== undefined && { uiConfig }),
                ...(enableBase64Output !== undefined && { enableBase64Output }),
            },
        });

        // 刷新页面缓存
        revalidatePath("/models");

        return NextResponse.json({
            success: true,
            message: "更新成功",
            model,
        });
    } catch (error) {
        console.error("更新模型定价错误:", error);
        return NextResponse.json({ error: "更新失败" }, { status: 500 });
    }
}

// 创建新模型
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

        const { id, name, provider, pricePerCall, description, endpoint, wavespeedModel, groupId, templateUrl, uiConfig } = await request.json();

        if (!id || !name || !provider || pricePerCall === undefined) {
            return NextResponse.json({ error: "必填字段不完整" }, { status: 400 });
        }

        // 检查 ID 是否已存在
        const existingModel = await prisma.aIModel.findUnique({
            where: { id },
        });
        if (existingModel) {
            return NextResponse.json({ error: `模型 ID "${id}" 已存在，请使用其他 ID` }, { status: 400 });
        }

        // 如果指定了分组，检查分组是否存在
        if (groupId && groupId !== "none") {
            const existingGroup = await prisma.modelGroup.findUnique({
                where: { id: groupId },
            });
            if (!existingGroup) {
                return NextResponse.json({ error: "指定的分组不存在" }, { status: 400 });
            }
        }

        const model = await prisma.aIModel.create({
            data: {
                id,
                name,
                provider,
                pricePerCall,
                description,
                endpoint,
                wavespeedModel,
                groupId: groupId === "none" ? null : groupId,
                templateUrl,
                uiConfig,
            },
        });

        // 刷新页面缓存
        revalidatePath("/models");

        return NextResponse.json({
            success: true,
            message: "创建成功",
            model,
        });
    } catch (error) {
        console.error("创建模型错误:", error);
        const errorMessage = error instanceof Error ? error.message : "创建失败";
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}

// 删除模型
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
            return NextResponse.json({ error: "模型 ID 必填" }, { status: 400 });
        }

        // 删除关联的 API 调用日志
        await prisma.apiCallLog.deleteMany({
            where: { modelId: id },
        });

        await prisma.aIModel.delete({
            where: { id },
        });

        // 刷新页面缓存
        revalidatePath("/models");

        return NextResponse.json({
            success: true,
            message: "删除成功",
        });
    } catch (error) {
        console.error("删除模型错误:", error);
        return NextResponse.json({ error: "删除失败" }, { status: 500 });
    }
}
