import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// 会员消费统计查询 API
export async function GET(request: NextRequest) {
    const session = await auth();

    if (!session?.user) {
        return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    // 验证管理员权限
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
    });

    if (!user || user.role !== "admin") {
        return NextResponse.json({ error: "无权访问" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const phone = searchParams.get("phone");
    const type = searchParams.get("type"); // consume | subscribe | all
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const exportCsv = searchParams.get("export") === "csv";

    // 构建查询条件
    const whereClause: any = {};

    // 日期范围
    if (startDate) {
        whereClause.createdAt = { ...whereClause.createdAt, gte: new Date(startDate) };
    }
    if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        whereClause.createdAt = { ...whereClause.createdAt, lte: end };
    }

    // 消费类型筛选
    if (type && type !== "all") {
        whereClause.type = type;
    } else {
        // 默认只查询消费类型（consume 和 subscribe）
        whereClause.type = { in: ["consume", "subscribe"] };
    }

    // 手机号筛选
    if (phone) {
        whereClause.user = {
            phone: { contains: phone },
        };
    }

    // 获取统计汇总
    const [totalAmount, totalCount, records, userCount] = await Promise.all([
        prisma.transaction.aggregate({
            _sum: { amount: true },
            where: whereClause,
        }),
        prisma.transaction.count({ where: whereClause }),
        prisma.transaction.findMany({
            where: whereClause,
            orderBy: { createdAt: "desc" },
            skip: exportCsv ? 0 : (page - 1) * pageSize,
            take: exportCsv ? 10000 : pageSize, // CSV 导出最多 10000 条
            include: {
                user: {
                    select: { phone: true, username: true, memberLevel: true },
                },
            },
        }),
        prisma.transaction.groupBy({
            by: ["userId"],
            where: whereClause,
            _count: true,
        }),
    ]);

    // 导出 CSV
    if (exportCsv) {
        const csvHeader = "用户,手机号,消费类型,金额,描述,时间\n";
        const csvRows = records.map((r: any) =>
            `"${r.user.username || "未设置"}","${r.user.phone}","${r.type === "consume" ? "模型调用" : "会员订阅"}",${Math.abs(r.amount)},"${r.description || ""}","${r.createdAt.toISOString()}"`
        ).join("\n");

        const csvContent = csvHeader + csvRows;

        return new NextResponse(csvContent, {
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="consumption_${new Date().toISOString().split("T")[0]}.csv"`,
            },
        });
    }

    // 计算人均消费
    const uniqueUsers = userCount.length;
    const avgConsumption = uniqueUsers > 0 ? (Math.abs(totalAmount._sum.amount || 0) / uniqueUsers) : 0;

    return NextResponse.json({
        summary: {
            totalAmount: Math.abs(totalAmount._sum.amount || 0),
            totalCount,
            uniqueUsers,
            avgConsumption: Math.round(avgConsumption * 100) / 100,
        },
        records: records.map((r: any) => ({
            id: r.id,
            user: r.user.username || r.user.phone,
            phone: r.user.phone,
            memberLevel: r.user.memberLevel,
            type: r.type,
            amount: Math.abs(r.amount),
            description: r.description,
            createdAt: r.createdAt,
        })),
        pagination: {
            page,
            pageSize,
            total: totalCount,
            totalPages: Math.ceil(totalCount / pageSize),
        },
    });
}
