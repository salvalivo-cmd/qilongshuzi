import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 获取用户列表
export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({ error: "请先登录" }, { status: 401 });
        }

        const admin = await prisma.user.findUnique({
            where: { id: session.user.id },
        });

        if (!admin || admin.role !== "admin") {
            return NextResponse.json({ error: "无权访问" }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const query = searchParams.get("q") || "";
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = 20;

        const where = query
            ? {
                OR: [
                    { phone: { contains: query } },
                    { username: { contains: query } },
                ],
            }
            : {};

        const [users, totalCount] = await Promise.all([
            prisma.user.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
                include: {
                    _count: {
                        select: { transactions: true, apiCalls: true },
                    },
                },
            }),
            prisma.user.count({ where }),
        ]);

        return NextResponse.json({ users, totalCount });
    } catch (error) {
        console.error("获取用户列表错误:", error);
        return NextResponse.json({ error: "获取失败" }, { status: 500 });
    }
}
