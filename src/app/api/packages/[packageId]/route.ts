import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 获取单个套餐信息（公开接口）
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ packageId: string }> }
) {
    try {
        const { packageId } = await params;

        const pkg = await prisma.package.findUnique({
            where: { id: packageId },
        });

        if (!pkg) {
            return NextResponse.json({ error: "套餐不存在" }, { status: 404 });
        }

        if (!pkg.isActive) {
            return NextResponse.json({ error: "套餐已停用" }, { status: 404 });
        }

        return NextResponse.json({ package: pkg });
    } catch (error) {
        console.error("获取套餐错误:", error);
        return NextResponse.json({ error: "获取失败" }, { status: 500 });
    }
}
