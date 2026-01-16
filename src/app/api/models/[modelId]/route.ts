import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 获取单个模型信息
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ modelId: string }> }
) {
    try {
        const { modelId } = await params;

        const model = await prisma.aIModel.findUnique({
            where: { id: modelId },
            include: { group: true },
        });

        if (!model) {
            return NextResponse.json({ error: "模型不存在" }, { status: 404 });
        }

        if (!model.isActive) {
            return NextResponse.json({ error: "模型已停用" }, { status: 404 });
        }

        return NextResponse.json({ model });
    } catch (error) {
        console.error("获取模型错误:", error);
        return NextResponse.json({ error: "获取失败" }, { status: 500 });
    }
}
