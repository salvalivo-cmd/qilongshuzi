import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // 验证是否为管理员
        const user = await prisma.user.findUnique({
            where: { id: session.user.id }
        })

        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        const { currentPassword, newPassword } = await request.json()

        if (!currentPassword || !newPassword) {
            return NextResponse.json({ error: '请输入当前密码和新密码' }, { status: 400 })
        }

        if (newPassword.length < 6) {
            return NextResponse.json({ error: '新密码长度至少为 6 位' }, { status: 400 })
        }

        // 验证当前密码是否正确
        const isMatch = await bcrypt.compare(currentPassword, user.password)
        if (!isMatch) {
            return NextResponse.json({ error: '当前密码错误' }, { status: 400 })
        }

        // 加密新密码
        const hashedPassword = await bcrypt.hash(newPassword, 10)

        // 更新密码
        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword }
        })

        return NextResponse.json({
            success: true,
            message: '密码修改成功'
        })
    } catch (error) {
        console.error('Failed to change password:', error)
        return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
    }
}
