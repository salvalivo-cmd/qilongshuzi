import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 更新用户状态/余额
export async function PUT(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({ error: "请先登录" }, { status: 401 });
        }

        const admin = await prisma.user.findUnique({
            where: { id: session.user.id },
        });

        if (!admin || admin.role !== "admin") {
            return NextResponse.json({ error: "无权操作" }, { status: 403 });
        }

        const { userId, action, amount, reason } = await request.json();

        if (!userId || !action) {
            return NextResponse.json({ error: "参数不完整" }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return NextResponse.json({ error: "用户不存在" }, { status: 404 });
        }

        // 不能操作管理员账号
        if (user.role === "admin") {
            return NextResponse.json({ error: "不能操作管理员账号" }, { status: 400 });
        }

        switch (action) {
            case "enable":
                await prisma.user.update({
                    where: { id: userId },
                    data: { status: 1 },
                });
                return NextResponse.json({ success: true, message: "账号已启用" });

            case "disable":
                await prisma.user.update({
                    where: { id: userId },
                    data: { status: 0 },
                });
                return NextResponse.json({ success: true, message: "账号已停用" });

            case "addBalance":
                if (!amount || amount <= 0) {
                    return NextResponse.json({ error: "请输入有效金额" }, { status: 400 });
                }
                const newBalanceAdd = user.balance + amount;
                await prisma.$transaction([
                    prisma.user.update({
                        where: { id: userId },
                        data: { balance: newBalanceAdd },
                    }),
                    prisma.transaction.create({
                        data: {
                            userId,
                            type: "recharge",
                            amount: amount,
                            points: amount,
                            balanceAfter: newBalanceAdd,
                            description: reason || "管理员赠送",
                        },
                    }),
                ]);
                return NextResponse.json({
                    success: true,
                    message: `已赠送 ${amount} 点`,
                    newBalance: newBalanceAdd,
                });

            case "deductBalance":
                if (!amount || amount <= 0) {
                    return NextResponse.json({ error: "请输入有效金额" }, { status: 400 });
                }
                if (user.balance < amount) {
                    return NextResponse.json({ error: "用户余额不足" }, { status: 400 });
                }
                const newBalanceDeduct = user.balance - amount;
                await prisma.$transaction([
                    prisma.user.update({
                        where: { id: userId },
                        data: { balance: newBalanceDeduct },
                    }),
                    prisma.transaction.create({
                        data: {
                            userId,
                            type: "consume",
                            amount: -amount,
                            points: -amount,
                            balanceAfter: newBalanceDeduct,
                            description: reason || "管理员扣除",
                        },
                    }),
                ]);
                return NextResponse.json({
                    success: true,
                    message: `已扣除 ${amount} 点`,
                    newBalance: newBalanceDeduct,
                });

            default:
                return NextResponse.json({ error: "未知操作" }, { status: 400 });
        }
    } catch (error) {
        console.error("用户管理操作错误:", error);
        return NextResponse.json({ error: "操作失败" }, { status: 500 });
    }
}
