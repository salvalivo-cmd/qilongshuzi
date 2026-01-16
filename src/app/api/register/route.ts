import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, isValidPhone, generateVerificationCode } from "@/lib/helpers";

// 发送验证码 (模拟)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { phone, username, password, code } = body;

        // 验证手机号格式
        if (!isValidPhone(phone)) {
            return NextResponse.json(
                { error: "手机号格式不正确" },
                { status: 400 }
            );
        }

        // 检查手机号是否已注册
        const existingUser = await prisma.user.findUnique({
            where: { phone },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: "该手机号已被注册" },
                { status: 400 }
            );
        }

        // 验证验证码
        const verificationCode = await prisma.verificationCode.findFirst({
            where: {
                phone,
                code,
                used: false,
                expiresAt: { gt: new Date() },
            },
            orderBy: { createdAt: "desc" },
        });

        if (!verificationCode) {
            return NextResponse.json(
                { error: "验证码无效或已过期" },
                { status: 400 }
            );
        }

        // 标记验证码已使用
        await prisma.verificationCode.update({
            where: { id: verificationCode.id },
            data: { used: true },
        });

        // 创建用户
        const hashedPassword = await hashPassword(password);
        const user = await prisma.user.create({
            data: {
                phone,
                username: username || `用户${phone.slice(-4)}`,
                password: hashedPassword,
                balance: 100, // 新用户赠送 100 点
            },
        });

        // 记录赠送交易
        await prisma.transaction.create({
            data: {
                userId: user.id,
                type: "recharge",
                amount: 0,
                points: 100,
                balanceAfter: 100,
                description: "新用户注册赠送",
            },
        });

        return NextResponse.json({
            success: true,
            message: "注册成功！已赠送 100 点体验额度",
            user: {
                id: user.id,
                phone: user.phone,
                username: user.username,
            },
        });
    } catch (error) {
        console.error("注册错误:", error);
        return NextResponse.json(
            { error: "注册失败，请稍后重试" },
            { status: 500 }
        );
    }
}
