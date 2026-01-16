import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidPhone, generateVerificationCode } from "@/lib/helpers";

// 发送验证码 (模拟)
export async function POST(request: NextRequest) {
    try {
        const { phone } = await request.json();

        // 验证手机号格式
        if (!isValidPhone(phone)) {
            return NextResponse.json(
                { error: "手机号格式不正确" },
                { status: 400 }
            );
        }

        // 检查是否频繁发送 (1分钟内只能发送1次)
        const recentCode = await prisma.verificationCode.findFirst({
            where: {
                phone,
                createdAt: { gt: new Date(Date.now() - 60 * 1000) },
            },
        });

        if (recentCode) {
            return NextResponse.json(
                { error: "验证码发送过于频繁，请1分钟后重试" },
                { status: 429 }
            );
        }

        // 生成验证码
        const code = generateVerificationCode();

        // 存储验证码 (5分钟有效)
        await prisma.verificationCode.create({
            data: {
                phone,
                code,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            },
        });

        // 模拟发送短信 - 实际生产环境替换为真实短信服务
        console.log(`[模拟短信] 向 ${phone} 发送验证码: ${code}`);

        return NextResponse.json({
            success: true,
            message: "验证码已发送",
            // 开发环境返回验证码便于测试
            ...(process.env.NODE_ENV === "development" && { code }),
        });
    } catch (error) {
        console.error("发送验证码错误:", error);
        return NextResponse.json(
            { error: "发送验证码失败，请稍后重试" },
            { status: 500 }
        );
    }
}
