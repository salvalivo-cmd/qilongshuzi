import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// WaveSpeed API 基础 URL
const WAVESPEED_API_BASE = "https://api.wavespeed.ai/api/v3";

// 获取 WaveSpeed API Key
async function getWavespeedApiKey(): Promise<string | null> {
    const setting = await prisma.systemSetting.findUnique({
        where: { key: "wavespeed_api_key" },
    });
    return setting?.value || null;
}

// 调用 WaveSpeed API
async function callWavespeedApi(
    modelPath: string,
    prompt: string,
    apiKey: string
): Promise<{ success: boolean; data?: unknown; error?: string }> {
    try {
        const response = await fetch(`${WAVESPEED_API_BASE}/${modelPath}`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ prompt }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            return {
                success: false,
                error: errorData.message || `API 错误: ${response.status}`,
            };
        }

        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        console.error("WaveSpeed API 调用失败:", error);
        return { success: false, error: "API 调用失败，请稍后重试" };
    }
}

// 模拟模型响应（当 API Key 未配置或模型未绑定时使用）
const mockResponses: Record<string, (prompt: string) => string> = {
    "gpt-4o": (prompt) =>
        `这是 GPT-4o 对您问题的回答：\n\n${prompt}\n\n作为一个 AI 助手，我可以帮助您解答各种问题、撰写文章、编写代码等。这是一个模拟响应，实际生产环境将连接真实的 AI API。`,

    "default": (prompt) =>
        `AI 回复：\n\n关于"${prompt}"这个问题，我来为您分析：\n\n这是一个模拟响应。请在管理后台配置 API Key 并为模型绑定 WaveSpeed 模型路径以启用真实 AI 调用。`,
};

export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({ error: "请先登录" }, { status: 401 });
        }

        const { modelId, prompt } = await request.json();

        if (!modelId || !prompt) {
            return NextResponse.json({ error: "参数不完整" }, { status: 400 });
        }

        // 获取模型信息
        const aiModel = await prisma.aIModel.findUnique({
            where: { id: modelId },
        });

        if (!aiModel) {
            return NextResponse.json({ error: "模型不存在" }, { status: 404 });
        }

        if (!aiModel.isActive) {
            return NextResponse.json({ error: "模型已停用" }, { status: 400 });
        }

        const price = aiModel.pricePerCall;

        // 获取用户信息
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
        });

        if (!user) {
            return NextResponse.json({ error: "用户不存在" }, { status: 404 });
        }

        // 检查会员点数是否过期，过期则清零
        const now = new Date();
        let effectiveMemberBalance = user.memberBalance;
        if (user.memberBalanceExpiry && user.memberBalanceExpiry < now) {
            // 会员点数已过期，清零
            effectiveMemberBalance = 0;
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    memberBalance: 0,
                    balance: user.permanentBalance,
                },
            });
        }

        // 计算有效总余额
        const effectiveBalance = user.permanentBalance + effectiveMemberBalance;

        if (effectiveBalance < price) {
            return NextResponse.json(
                { error: `余额不足，当前余额 ${effectiveBalance} 点，需要 ${price} 点` },
                { status: 400 }
            );
        }

        let result: string;
        let callSuccess = true;
        let errorMessage: string | undefined;

        // 检查是否配置了 WaveSpeed 模型路径
        if (aiModel.wavespeedModel) {
            // 获取 API Key
            const apiKey = await getWavespeedApiKey();

            if (!apiKey) {
                return NextResponse.json(
                    { error: "系统未配置 API Key，请联系管理员" },
                    { status: 500 }
                );
            }

            // 调用真实 WaveSpeed API
            const apiResult = await callWavespeedApi(
                aiModel.wavespeedModel,
                prompt,
                apiKey
            );

            if (apiResult.success) {
                // 根据返回格式提取结果
                const data = apiResult.data as Record<string, unknown>;
                result = JSON.stringify(data, null, 2);
            } else {
                callSuccess = false;
                errorMessage = apiResult.error;
                result = `API 调用失败: ${apiResult.error}`;
            }
        } else {
            // 使用模拟响应
            const mockFn = mockResponses[aiModel.name] || mockResponses["default"];
            result = mockFn(prompt);
        }

        // 只有成功时才扣费
        if (callSuccess) {
            // 优先扣减会员点数，不足时再扣永久点数
            let memberDeduct = 0;
            let permanentDeduct = 0;
            let newMemberBalance = effectiveMemberBalance;
            let newPermanentBalance = user.permanentBalance;

            if (effectiveMemberBalance >= price) {
                // 会员点数足够
                memberDeduct = price;
                newMemberBalance = effectiveMemberBalance - price;
            } else {
                // 会员点数不足，先用完会员点数，再用永久点数
                memberDeduct = effectiveMemberBalance;
                permanentDeduct = price - effectiveMemberBalance;
                newMemberBalance = 0;
                newPermanentBalance = user.permanentBalance - permanentDeduct;
            }

            const newBalance = newPermanentBalance + newMemberBalance;

            await prisma.user.update({
                where: { id: user.id },
                data: {
                    memberBalance: newMemberBalance,
                    permanentBalance: newPermanentBalance,
                    balance: newBalance,
                },
            });

            // 记录交易
            const desc = memberDeduct > 0 && permanentDeduct > 0
                ? `调用 ${aiModel.name}（扣除会员点数 ${memberDeduct}，永久点数 ${permanentDeduct}）`
                : `调用 ${aiModel.name}`;

            await prisma.transaction.create({
                data: {
                    userId: user.id,
                    type: "consume",
                    amount: price,
                    points: -price,
                    balanceAfter: newBalance,
                    description: desc,
                },
            });

            // 记录调用日志
            await prisma.apiCallLog.create({
                data: {
                    userId: user.id,
                    modelId: aiModel.id,
                    cost: price,
                    status: "success",
                },
            });

            return NextResponse.json({
                success: true,
                result,
                cost: price,
                balance: newBalance,
            });
        } else {
            // 记录失败的调用日志（不扣费）
            await prisma.apiCallLog.create({
                data: {
                    userId: user.id,
                    modelId: aiModel.id,
                    cost: 0,
                    status: "failed",
                    errorMessage,
                },
            });

            return NextResponse.json(
                { error: errorMessage || "调用失败" },
                { status: 500 }
            );
        }
    } catch (error) {
        console.error("模型调用错误:", error);
        return NextResponse.json(
            { error: "调用失败，请稍后重试" },
            { status: 500 }
        );
    }
}
