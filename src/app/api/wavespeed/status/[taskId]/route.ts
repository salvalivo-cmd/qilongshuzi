import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getWaveSpeedTaskStatus } from '@/lib/wavespeed'
import { prisma } from '@/lib/db'

export async function GET(
    req: NextRequest,
    context: { params: Promise<{ taskId: string }> }
) {
    try {
        // 验证用户登录
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: '请先登录' },
                { status: 401 }
            )
        }

        // Next.js 16 中 params 是 Promise
        const { taskId } = await context.params

        if (!taskId) {
            return NextResponse.json(
                { error: '缺少任务 ID' },
                { status: 400 }
            )
        }

        // 查询任务状态
        console.log('正在查询任务状态:', taskId)
        const taskStatus = await getWaveSpeedTaskStatus(taskId)
        console.log('任务状态结果:', taskStatus)

        // 如果任务完成或失败，更新数据库日志
        if (taskStatus.status === 'completed' || taskStatus.status === 'failed') {
            const user = await prisma.user.findUnique({
                where: { id: session.user.id }
            })

            if (user) {
                // 查找最近的 processing 状态的日志
                const recentLog = await prisma.apiCallLog.findFirst({
                    where: {
                        userId: user.id,
                        status: 'processing'
                    },
                    orderBy: {
                        createdAt: 'desc'
                    },
                    include: {
                        model: true
                    }
                })

                if (recentLog) {
                    // 更新日志状态并保存生成结果
                    await prisma.apiCallLog.update({
                        where: { id: recentLog.id },
                        data: {
                            status: taskStatus.status === 'completed' ? 'success' : 'failed',
                            errorMessage: taskStatus.error,
                            // 保存生成结果（如果成功）
                            resultType: taskStatus.status === 'completed' && taskStatus.result?.type
                                ? taskStatus.result.type
                                : null,
                            resultUrl: taskStatus.status === 'completed' && taskStatus.result?.url
                                ? taskStatus.result.url
                                : null,
                            thumbnail: taskStatus.status === 'completed' && taskStatus.result?.thumbnail
                                ? taskStatus.result.thumbnail
                                : null
                        }
                    })

                    // 如果任务失败，退还费用（精确退回到对应余额类型）
                    if (taskStatus.status === 'failed' && recentLog.cost > 0) {
                        const memberRefund = recentLog.memberCost || 0
                        const permanentRefund = recentLog.permanentCost || 0
                        const totalRefund = recentLog.cost

                        // 分别退还到对应的余额类型
                        await prisma.user.update({
                            where: { id: user.id },
                            data: {
                                memberBalance: { increment: memberRefund },
                                permanentBalance: { increment: permanentRefund },
                                balance: { increment: totalRefund }
                            }
                        })

                        // 获取退款后的余额
                        const updatedUser = await prisma.user.findUnique({
                            where: { id: user.id }
                        })

                        // 创建退款交易记录（包含详情）
                        const refundDetails = []
                        if (memberRefund > 0) refundDetails.push(`会员${memberRefund}点`)
                        if (permanentRefund > 0) refundDetails.push(`永久${permanentRefund}点`)
                        const refundDesc = refundDetails.length > 0
                            ? `（${refundDetails.join('+')}）`
                            : ''

                        await prisma.transaction.create({
                            data: {
                                userId: user.id,
                                type: 'refund',
                                amount: 0,
                                points: totalRefund,
                                balanceAfter: updatedUser?.balance || 0,
                                description: `生成失败退款${refundDesc} - ${recentLog.model?.name || '未知模型'}`
                            }
                        })

                        console.log(`已退还 ${totalRefund} 点给用户 ${user.id}（会员:${memberRefund}, 永久:${permanentRefund}）`)
                    }
                }
            }
        }

        return NextResponse.json({
            taskId,
            status: taskStatus.status,
            result: taskStatus.result,
            error: taskStatus.error
        })

    } catch (error: any) {
        console.error('查询任务状态错误:', error)
        return NextResponse.json(
            { error: error.message || '查询失败' },
            { status: 500 }
        )
    }
}
