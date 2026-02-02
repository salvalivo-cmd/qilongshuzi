import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/helpers";

export const dynamic = 'force-dynamic';

// GET: 获取验证码列表
export async function GET(request: NextRequest) {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = 20;

    const codes = await prisma.invitationCode.findMany({
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
    });

    const total = await prisma.invitationCode.count();

    return NextResponse.json({
        codes,
        totalPages: Math.ceil(total / pageSize),
        currentPage: page,
    });
}

// POST: 生成验证码
export async function POST(request: NextRequest) {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { count = 1 } = await request.json();
        const generatedCodes = [];

        for (let i = 0; i < count; i++) {
            // 生成 8 位包含大写字母和数字的随机码
            const code = Math.random().toString(36).substring(2, 10).toUpperCase();
            generatedCodes.push({ code });
        }

        await prisma.invitationCode.createMany({
            data: generatedCodes,
            skipDuplicates: true, // 防止极小概率的碰撞
        });

        return NextResponse.json({ success: true, count: generatedCodes.length });
    } catch (error) {
        console.error("Generate codes error:", error);
        return NextResponse.json({ error: "Failed to generate codes" }, { status: 500 });
    }
}
