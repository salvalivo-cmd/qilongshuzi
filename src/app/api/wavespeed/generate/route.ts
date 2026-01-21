import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createWaveSpeedTask } from '@/lib/wavespeed'

export async function POST(req: NextRequest) {
    try {
        // 1. 验证用户登录
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: '请先登录' },
                { status: 401 }
            )
        }

        // 2. 解析请求参数
        const body = await req.json()
        const { modelId, prompt, image, parameters = {} } = body

        if (!modelId || !prompt) {
            return NextResponse.json(
                { error: '缺少必要参数' },
                { status: 400 }
            )
        }

        // 3. 获取模型信息
        const model = await prisma.aIModel.findUnique({
            where: { id: modelId }
        })

        if (!model) {
            return NextResponse.json(
                { error: '模型不存在' },
                { status: 404 }
            )
        }

        if (!model.isActive) {
            return NextResponse.json(
                { error: '模型已下线' },
                { status: 403 }
            )
        }

        if (model.provider !== 'wavespeed') {
            return NextResponse.json(
                { error: '此模型不支持 WaveSpeed API' },
                { status: 400 }
            )
        }

        if (!model.wavespeedModel) {
            return NextResponse.json(
                { error: '模型配置错误：缺少 WaveSpeed UUID' },
                { status: 500 }
            )
        }

        // 4. 计算实际价格（支持时长定价）
        let actualPrice = model.pricePerCall
        let pricingInfo = ''

        if (model.uiConfig) {
            try {
                const config = JSON.parse(model.uiConfig)
                if (config.durationPricing?.enabled) {
                    const priceField = config.durationPricing.priceField || 'duration'
                    const durationValue = parameters[priceField]

                    if (durationValue !== undefined) {
                        const durationKey = String(durationValue)
                        const durationPrice = config.durationPricing.prices?.[durationKey]

                        if (durationPrice !== undefined) {
                            actualPrice = durationPrice
                            pricingInfo = `${durationKey}秒视频`
                        } else if (config.durationPricing.defaultPrice !== undefined) {
                            actualPrice = config.durationPricing.defaultPrice
                        }
                    }
                }
            } catch {
                // 解析失败，使用默认价格
                console.warn('解析 uiConfig 失败，使用默认价格')
            }
        }

        // 5. 获取用户信息并检查余额
        const user = await prisma.user.findUnique({
            where: { id: session.user.id }
        })

        if (!user) {
            return NextResponse.json(
                { error: '用户不存在' },
                { status: 404 }
            )
        }

        // 检查会员点数是否过期
        const now = new Date()
        const effectiveMemberBalance =
            user.memberBalanceExpiry && user.memberBalanceExpiry > now
                ? user.memberBalance
                : 0

        const effectiveBalance = user.permanentBalance + effectiveMemberBalance

        if (effectiveBalance < actualPrice) {
            return NextResponse.json(
                { error: '余额不足，请充值' },
                { status: 402 }
            )
        }

        // 6. 调用 WaveSpeed API（根据模型配置决定是否使用 BASE64）
        const { taskId } = await createWaveSpeedTask({
            modelUuid: model.wavespeedModel,
            prompt,
            image,
            parameters,
            enableBase64Output: model.enableBase64Output  // 使用模型配置
        })

        // 7. 扣除点数（优先扣除会员点数）
        let deductedMemberBalance = 0
        let deductedPermanentBalance = 0

        if (effectiveMemberBalance >= actualPrice) {
            // 会员点数足够
            deductedMemberBalance = actualPrice
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    memberBalance: { decrement: actualPrice },
                    balance: { decrement: actualPrice }
                }
            })
        } else if (effectiveMemberBalance > 0) {
            // 会员点数 + 永久点数
            deductedMemberBalance = effectiveMemberBalance
            deductedPermanentBalance = actualPrice - effectiveMemberBalance
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    memberBalance: 0,
                    permanentBalance: { decrement: deductedPermanentBalance },
                    balance: { decrement: actualPrice }
                }
            })
        } else {
            // 仅扣除永久点数
            deductedPermanentBalance = actualPrice
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    permanentBalance: { decrement: actualPrice },
                    balance: { decrement: actualPrice }
                }
            })
        }

        // 8. 记录 API 调用日志（包含扣费详情，便于精确退款）
        await prisma.apiCallLog.create({
            data: {
                userId: user.id,
                modelId: model.id,
                cost: actualPrice,
                memberCost: deductedMemberBalance,
                permanentCost: deductedPermanentBalance,
                status: 'processing'
            }
        })

        // 9. 记录交易
        const description = pricingInfo
            ? `使用 ${model.name} 生成${pricingInfo}`
            : `使用 ${model.name} 生成内容`

        await prisma.transaction.create({
            data: {
                userId: user.id,
                type: 'consume',
                amount: 0,
                points: actualPrice,
                balanceAfter: effectiveBalance - actualPrice,
                description
            }
        })

        // 10. 返回任务 ID
        return NextResponse.json({
            taskId,
            status: 'processing',
            model: model.name,
            cost: actualPrice,
            estimatedTime: model.wavespeedModel.includes('video') ? 120 : 5
        })

    } catch (error: any) {
        console.error('WaveSpeed 生成错误:', error)
        return NextResponse.json(
            { error: error.message || '生成失败' },
            { status: 500 }
        )
    }
}
