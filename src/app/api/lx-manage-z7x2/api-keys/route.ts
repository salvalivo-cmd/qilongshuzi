import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

// GET - 获取所有 API Keys
export async function GET() {
    console.log('[DEBUG-GET] Entering GET /api-keys');

    // 动态加载防止缓存污染
    const { createRequire } = await import('module');
    const require = createRequire(import.meta.url);
    const { PrismaClient } = require('@prisma/client');
    const localPrisma = new PrismaClient();

    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // 验证管理员权限
        const admin = await (localPrisma as any).user.findUnique({
            where: { id: session.user.id }
        })
        if (!admin || admin.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        const keys = await (localPrisma as any).wavespeedApiKey.findMany({
            orderBy: [
                { priority: 'desc' },
                { createdAt: 'desc' }
            ]
        })

        // 对 API Key 进行脱敏处理
        const maskedKeys = keys.map((key: any) => ({
            ...key,
            apiKey: key.apiKey.slice(0, 8) + '****' + key.apiKey.slice(-4)
        }))

        return NextResponse.json({ keys: maskedKeys })
    } catch (error: any) {
        console.error('Failed to fetch API keys:', error)
        return NextResponse.json({
            error: '获取 API Keys 失败',
            message: error?.message || String(error)
        }, { status: 500 })
    } finally {
        await localPrisma.$disconnect();
    }
}

// POST - 添加新的 API Key（直接保存，不验证余额）
export async function POST(request: Request) {
    console.log('[DEBUG-POST] Entering POST /api-keys');

    // 强行在局部加载，解决全局引用丢失问题
    const { createRequire } = await import('module');
    const require = createRequire(import.meta.url);
    const { PrismaClient } = require('@prisma/client');
    const localPrisma = new PrismaClient();

    try {
        console.log('[DEBUG-POST] Checking localPrisma status:', !!localPrisma, !!(localPrisma as any).user);

        let session;
        try {
            session = await auth()
            console.log('[DEBUG-POST] auth() identity:', session?.user?.id);
        } catch (authError: any) {
            console.error('[DEBUG-POST] auth() CRASHED:', authError);
            return NextResponse.json({ error: '认证模块异常', details: authError.message }, { status: 500 });
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // 验证管理员权限
        const admin = await (localPrisma as any).user.findUnique({
            where: { id: session.user.id }
        })

        if (!admin || admin.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        const { name, apiKey, priority = 0 } = await request.json()

        if (!name || !apiKey || apiKey.length < 10) {
            return NextResponse.json({ error: '请填写名称和有效的 API Key' }, { status: 400 })
        }

        // 检查 Key 是否已存在
        const existing = await (localPrisma as any).wavespeedApiKey.findUnique({
            where: { apiKey }
        })

        if (existing) {
            return NextResponse.json({ error: '此 API Key 已存在' }, { status: 400 })
        }

        // 直接创建新 Key
        const newKey = await (localPrisma as any).wavespeedApiKey.create({
            data: {
                name,
                apiKey,
                priority: parseInt(priority as any) || 0,
                status: 'active',
                isActive: true
            }
        })

        return NextResponse.json({
            success: true,
            message: 'Key 添加成功',
            key: {
                ...newKey,
                apiKey: newKey.apiKey.slice(0, 8) + '****' + newKey.apiKey.slice(-4)
            }
        })
    } catch (error: any) {
        console.error('Failed to create API key. Full error:', error);
        return NextResponse.json({
            error: '数据操作失败',
            message: error?.message || String(error),
            details: error?.stack || String(error)
        }, { status: 500 })
    } finally {
        await localPrisma.$disconnect();
    }
}
