import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 获取所有模型（带分组）- 公开 API
export async function GET() {
    try {
        // 获取所有启用的分组
        const groups = await prisma.modelGroup.findMany({
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
            include: {
                models: {
                    where: { isActive: true },
                    orderBy: { sortOrder: "asc" },
                },
            },
        });

        // 获取所有启用的模型
        const allModels = await prisma.aIModel.findMany({
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
            include: { group: true },
        });

        return NextResponse.json({
            groups,
            models: allModels,
        });
    } catch (error) {
        console.error("获取模型列表错误:", error);
        return NextResponse.json({ error: "获取失败" }, { status: 500 });
    }
}
