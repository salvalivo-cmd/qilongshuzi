import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getWaveSpeedTaskStatus } from '@/lib/wavespeed'
import { prisma } from '@/lib/prisma'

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

        // 如果任务完成，更新数据库日志
        if (taskStatus.status === 'completed' || taskStatus.status === 'failed') {
            // 查找对应的API调用日志（通过用户和时间范围）
            const user = await prisma.user.findUnique({
                where: { id: session.user.id }
            })

            if (user) {
                // 更新最近的processing状态的日志
                const recentLog = await prisma.apiCallLog.findFirst({
                    where: {
                        userId: user.id,
                        status: 'processing'
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                })

                if (recentLog) {
                    await prisma.apiCallLog.update({
                        where: { id: recentLog.id },
                        data: {
                            status: taskStatus.status === 'completed' ? 'success' : 'failed',
                            errorMessage: taskStatus.error
                        }
                    })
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
