import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// 购买套餐
export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({ error: "请先登录" }, { status: 401 });
        }

        const { packageId } = await request.json();

        if (!packageId) {
            return NextResponse.json({ error: "套餐 ID 必填" }, { status: 400 });
        }

        // 获取套餐信息
        const pkg = await prisma.package.findUnique({
            where: { id: packageId },
        });

        if (!pkg) {
            return NextResponse.json({ error: "套餐不存在" }, { status: 404 });
        }

        if (!pkg.isActive) {
            return NextResponse.json({ error: "该套餐已停用" }, { status: 400 });
        }

        // 获取用户信息
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
        });

        if (!user) {
            return NextResponse.json({ error: "用户不存在" }, { status: 404 });
        }

        // TODO: 实际支付流程（对接支付宝/微信支付）
        // 这里暂时模拟支付成功

        const now = new Date();
        const points = pkg.points || 0;

        if (pkg.type === "points") {
            // 充值类套餐：增加永久点数
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    permanentBalance: { increment: points },
                    balance: { increment: points },
                },
            });

            // 记录交易
            await prisma.transaction.create({
                data: {
                    userId: user.id,
                    type: "recharge",
                    amount: points,
                    description: `购买${pkg.name}，获得 ${points} 永久点数`,
                },
            });
        } else if (pkg.type === "monthly") {
            // 检查是否在会员有效期内已购买过订阅
            if (user.memberBalanceExpiry && user.memberBalanceExpiry > now) {
                // 用户当前是有效会员，检查是否在本期间内购买过
                const duration = pkg.duration || 30;
                // 计算当前会员周期开始时间
                const currentPeriodStart = new Date(user.memberBalanceExpiry.getTime() - duration * 24 * 60 * 60 * 1000);

                // 查找在当前周期内的订阅购买记录
                const recentSubscription = await prisma.transaction.findFirst({
                    where: {
                        userId: user.id,
                        type: 'subscribe',
                        createdAt: {
                            gte: currentPeriodStart
                        }
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                });

                if (recentSubscription) {
                    const expiryDateStr = user.memberBalanceExpiry.toLocaleDateString('zh-CN');
                    return NextResponse.json({
                        error: `您已是会员，有效期至 ${expiryDateStr}，有效期内不可重复购买订阅套餐`
                    }, { status: 400 });
                }
            }

            // 会员订阅类套餐：增加会员点数，设置过期时间
            const duration = pkg.duration || 30; // 默认30天
            const expiryDate = new Date(now.getTime() + duration * 24 * 60 * 60 * 1000);

            // 检查是否有现有会员点数
            let newMemberBalance = points;
            let newExpiry = expiryDate;

            if (user.memberBalance > 0 && user.memberBalanceExpiry && user.memberBalanceExpiry > now) {
                // 如果现有会员点数未过期，累加点数，过期时间取较晚的
                newMemberBalance = user.memberBalance + points;
                newExpiry = user.memberBalanceExpiry > expiryDate ? user.memberBalanceExpiry : expiryDate;
            }

            await prisma.user.update({
                where: { id: user.id },
                data: {
                    memberBalance: newMemberBalance,
                    memberBalanceExpiry: newExpiry,
                    balance: user.permanentBalance + newMemberBalance,
                    memberLevel: 1,
                    memberExpiry: newExpiry,
                },
            });

            // 记录交易（使用 subscribe 类型以便后续检查）
            await prisma.transaction.create({
                data: {
                    userId: user.id,
                    type: "subscribe",
                    amount: points,
                    description: `购买${pkg.name}，获得 ${points} 会员点数（${duration}天有效）`,
                },
            });
        }

        return NextResponse.json({
            success: true,
            message: `购买成功！${pkg.type === "points" ? `获得 ${points} 永久点数` : `获得 ${points} 会员点数`}`,
            package: pkg,
        });
    } catch (error) {
        console.error("购买套餐错误:", error);
        const errorMessage = error instanceof Error ? error.message : "购买失败";
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}
