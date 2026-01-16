import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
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

        // 4. 获取用户信息并检查余额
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

        if (effectiveBalance < model.pricePerCall) {
            return NextResponse.json(
                { error: '余额不足，请充值' },
                { status: 402 }
            )
        }

        // 5. 调用 WaveSpeed API
        const { taskId } = await createWaveSpeedTask({
            modelUuid: model.wavespeedModel,
            prompt,
            image,
            parameters
        })

        // 6. 扣除点数（优先扣除会员点数）
        let deductedMemberBalance = 0
        let deductedPermanentBalance = 0

        if (effectiveMemberBalance >= model.pricePerCall) {
            // 会员点数足够
            deductedMemberBalance = model.pricePerCall
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    memberBalance: { decrement: model.pricePerCall },
                    balance: { decrement: model.pricePerCall }
                }
            })
        } else if (effectiveMemberBalance > 0) {
            // 会员点数 + 永久点数
            deductedMemberBalance = effectiveMemberBalance
            deductedPermanentBalance = model.pricePerCall - effectiveMemberBalance
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    memberBalance: 0,
                    permanentBalance: { decrement: deductedPermanentBalance },
                    balance: { decrement: model.pricePerCall }
                }
            })
        } else {
            // 仅扣除永久点数
            deductedPermanentBalance = model.pricePerCall
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    permanentBalance: { decrement: model.pricePerCall },
                    balance: { decrement: model.pricePerCall }
                }
            })
        }

        // 7. 记录 API 调用日志
        await prisma.apiCallLog.create({
            data: {
                userId: user.id,
                modelId: model.id,
                cost: model.pricePerCall,
                status: 'processing'
            }
        })

        // 8. 记录交易
        await prisma.transaction.create({
            data: {
                userId: user.id,
                type: 'consume',
                amount: 0,
                points: model.pricePerCall,
                balanceAfter: effectiveBalance - model.pricePerCall,
                description: `使用 ${model.name} 生成内容`
            }
        })

        // 9. 返回任务 ID
        return NextResponse.json({
            taskId,
            status: 'processing',
            model: model.name,
            cost: model.pricePerCall,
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
