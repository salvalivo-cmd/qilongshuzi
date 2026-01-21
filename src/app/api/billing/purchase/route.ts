import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// 套餐数据（与前端保持一致）
const packages: Record<string, {
    name: string;
    type: string;
    price: number;
    points?: number;
    duration?: number;
    memberLevel?: number;
}> = {
    "points-100": { name: "体验包", type: "points", price: 10, points: 100 },
    "points-500": { name: "标准包", type: "points", price: 45, points: 500 },
    "points-1000": { name: "专业包", type: "points", price: 80, points: 1000 },
    "monthly": { name: "月卡会员", type: "monthly", price: 99, duration: 30, points: 2000, memberLevel: 1 },
};

export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({ error: "请先登录" }, { status: 401 });
        }

        const { packageId } = await request.json();

        const pkg = packages[packageId];
        if (!pkg) {
            return NextResponse.json({ error: "无效的套餐" }, { status: 400 });
        }

        // 获取用户
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
        });

        if (!user) {
            return NextResponse.json({ error: "用户不存在" }, { status: 404 });
        }

        // 模拟支付成功，更新用户数据
        let newBalance = user.balance;
        let memberLevel = user.memberLevel;
        let memberExpiry = user.memberExpiry;

        if (pkg.type === "points") {
            // 点数充值
            newBalance = user.balance + (pkg.points || 0);
        } else if (pkg.type === "monthly") {
            // 检查是否在会员有效期内已购买过订阅
            const now = new Date();

            if (user.memberExpiry && user.memberExpiry > now) {
                // 用户当前是有效会员，检查是否在本期间内购买过
                // 计算当前会员周期开始时间（假设都是30天周期）
                const currentPeriodStart = new Date(user.memberExpiry.getTime() - (pkg.duration || 30) * 24 * 60 * 60 * 1000);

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
                    const expiryDate = user.memberExpiry.toLocaleDateString('zh-CN');
                    return NextResponse.json({
                        error: `您已是会员，有效期至 ${expiryDate}，有效期内不可重复购买订阅套餐`,
                        memberExpiry: user.memberExpiry
                    }, { status: 400 });
                }
            }

            // 月卡会员
            newBalance = user.balance + (pkg.points || 0);
            memberLevel = pkg.memberLevel || 1;
            // 设置会员到期时间
            if (memberExpiry && memberExpiry > now) {
                // 续期
                memberExpiry = new Date(memberExpiry.getTime() + (pkg.duration || 30) * 24 * 60 * 60 * 1000);
            } else {
                // 新开通
                memberExpiry = new Date(now.getTime() + (pkg.duration || 30) * 24 * 60 * 60 * 1000);
            }
        }

        // 更新用户
        await prisma.user.update({
            where: { id: user.id },
            data: {
                balance: newBalance,
                memberLevel,
                memberExpiry,
            },
        });

        // 记录交易
        await prisma.transaction.create({
            data: {
                userId: user.id,
                type: pkg.type === "monthly" ? "subscribe" : "recharge",
                amount: pkg.price,
                points: pkg.points,
                balanceAfter: newBalance,
                description: `购买${pkg.name}`,
            },
        });

        return NextResponse.json({
            success: true,
            message: `${pkg.name}购买成功！`,
            balance: newBalance,
            memberLevel,
            memberExpiry,
        });
    } catch (error) {
        console.error("购买错误:", error);
        return NextResponse.json(
            { error: "购买失败，请稍后重试" },
            { status: 500 }
        );
    }
}
