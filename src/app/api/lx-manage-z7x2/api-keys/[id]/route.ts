import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

// PUT - 更新 API Key
export async function PUT(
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
        const { name, priority, isActive, status } = await request.json()

        const key = await prisma.wavespeedApiKey.findUnique({
            where: { id }
        })

        if (!key) {
            return NextResponse.json({ error: 'Key not found' }, { status: 404 })
        }

        const updatedKey = await prisma.wavespeedApiKey.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(priority !== undefined && { priority }),
                ...(isActive !== undefined && { isActive }),
                ...(status !== undefined && { status }),
                updatedAt: new Date()
            }
        })

        return NextResponse.json({
            success: true,
            key: {
                ...updatedKey,
                apiKey: updatedKey.apiKey.slice(0, 8) + '****' + updatedKey.apiKey.slice(-4)
            }
        })
    } catch (error) {
        console.error('Failed to update API key:', error)
        return NextResponse.json({ error: 'Failed to update API key' }, { status: 500 })
    }
}

// DELETE - 删除 API Key
export async function DELETE(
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

        const key = await prisma.wavespeedApiKey.findUnique({
            where: { id }
        })

        if (!key) {
            return NextResponse.json({ error: 'Key not found' }, { status: 404 })
        }

        await prisma.wavespeedApiKey.delete({
            where: { id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Failed to delete API key:', error)
        return NextResponse.json({ error: 'Failed to delete API key' }, { status: 500 })
    }
}
