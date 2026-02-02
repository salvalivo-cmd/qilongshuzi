import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import { refreshKeyBalance } from '@/lib/wavespeed'

// POST - 刷新单个 Key 的余额
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // 从数据库验证管理员权限
        const admin = await prisma.user.findUnique({
            where: { id: session.user.id }
        })
        if (!admin || admin.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        const { id } = await params

        const { balance, currency } = await refreshKeyBalance(id)

        return NextResponse.json({
            success: true,
            balance,
            currency
        })
    } catch (error) {
        console.error('Failed to refresh balance:', error)
        return NextResponse.json({
            error: error instanceof Error ? error.message : 'Failed to refresh balance'
        }, { status: 500 })
    }
}
