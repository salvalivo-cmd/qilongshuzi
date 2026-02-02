import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, isValidPhone, generateVerificationCode } from "@/lib/helpers";

// 发送验证码 (模拟)
// 发送验证码 (模拟)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { phone, username, password, invitationCode } = body;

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

        // -------------------------------------------------------------
        // 1. 邀请码校验
        // -------------------------------------------------------------
        const invitationSetting = await prisma.systemSetting.findUnique({
            where: { key: "enable_invitation_code" }
        });
        const isInvitationEnabled = invitationSetting?.value !== "false"; // Default True

        let validCodeId = null;

        if (isInvitationEnabled) {
            if (!invitationCode) {
                return NextResponse.json({ error: "请输入邀请码" }, { status: 400 });
            }

            const codeRecord = await prisma.invitationCode.findUnique({
                where: { code: invitationCode }
            });

            if (!codeRecord) {
                return NextResponse.json({ error: "邀请码不存在" }, { status: 400 });
            }

            if (codeRecord.isUsed) {
                return NextResponse.json({ error: "邀请码已被使用" }, { status: 400 });
            }

            validCodeId = codeRecord.id;
        }

        // -------------------------------------------------------------
        // 2. 获取赠送点数配置
        // -------------------------------------------------------------
        const bonusSetting = await prisma.systemSetting.findUnique({
            where: { key: "registration_bonus" }
        });
        const bonusPoints = bonusSetting ? parseInt(bonusSetting.value) : 0;

        // -------------------------------------------------------------
        // 3. 创建用户
        // -------------------------------------------------------------
        const hashedPassword = await hashPassword(password);

        // Transaction to ensure atomicity of User Creation + Code Usage
        const result = await prisma.$transaction(async (tx) => {
            // Create User
            const newUser = await tx.user.create({
                data: {
                    phone,
                    username: username || `用户${phone.slice(-4)}`,
                    password: hashedPassword,
                    balance: bonusPoints,
                },
            });

            // Log Transaction if bonus > 0
            if (bonusPoints > 0) {
                await tx.transaction.create({
                    data: {
                        userId: newUser.id,
                        type: "recharge",
                        amount: 0,
                        points: bonusPoints,
                        balanceAfter: bonusPoints,
                        description: "新用户注册赠送",
                    },
                });
            }

            // Mark Code as Used
            if (validCodeId) {
                await tx.invitationCode.update({
                    where: { id: validCodeId },
                    data: {
                        isUsed: true,
                        usedByUserId: newUser.id
                    }
                });
            }

            return newUser;
        });

        return NextResponse.json({
            success: true,
            message: bonusPoints > 0 ? `注册成功！已赠送 ${bonusPoints} 点体验额度` : "注册成功！",
            user: {
                id: result.id,
                phone: result.phone,
                username: result.username,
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
