import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Start seeding...')

    // 1. Create Model Groups
    const groups = [
        {
            name: '爆款带货',
            slug: 'e-commerce',
            description: '针对电商短视频、带货图文优化的 AI 模型',
            icon: 'ShoppingBag',
            color: 'from-brand-green to-emerald-500',
            sortOrder: 1
        },
        {
            name: '短剧制作',
            slug: 'short-drama',
            description: '专业影视级视频生成与分镜处理',
            icon: 'Film',
            color: 'from-brand-purple to-pink-500',
            sortOrder: 2
        },
        {
            name: '动漫生成',
            slug: 'anime',
            description: '多种画风的角色生成与场景绘制',
            icon: 'Palette',
            color: 'from-brand-pink to-rose-400',
            sortOrder: 3
        },
        {
            name: '全能 AIGC',
            slug: 'universal',
            description: '通用的高质量图像与文本处理能力',
            icon: 'Sparkles',
            color: 'from-brand-blue to-indigo-500',
            sortOrder: 4
        }
    ]

    for (const groupData of groups) {
        const group = await prisma.modelGroup.upsert({
            where: { name: groupData.name },
            update: groupData,
            create: groupData
        })

        console.log(`Created/Updated Group: ${group.name}`)

        // 3. Create Models for each group using aIModel (首字母小写 + AI 大写)
        if (group.slug === 'e-commerce') {
            await prisma.aIModel.upsert({
                where: { id: 'model-ec-1' },
                update: {},
                create: {
                    id: 'model-ec-1',
                    name: '产品光影渲染器 v2',
                    provider: 'wavespeed',
                    wavespeedModel: 'fluxpro-v3',
                    pricePerCall: 0.5,
                    description: '让普通产品图瞬间拥有电影级光影',
                    icon: 'Sun',
                    color: 'from-brand-green to-emerald-400',
                    features: JSON.stringify(['极致光影', '自动抠图', '电商专用']),
                    isHot: true,
                    groupId: group.id
                }
            })
            await prisma.aIModel.upsert({
                where: { id: 'model-ec-2' },
                update: {},
                create: {
                    id: 'model-ec-2',
                    name: 'AI 虚拟模特',
                    provider: 'wavespeed',
                    wavespeedModel: 'stable-diffusion-xl',
                    pricePerCall: 1.0,
                    description: '多种风格虚拟人物，完美穿搭展示',
                    icon: 'UserCircle',
                    color: 'from-emerald-400 to-teal-500',
                    features: JSON.stringify(['全自动穿搭', '真实面容', '高产出']),
                    groupId: group.id
                }
            })
        }

        if (group.slug === 'short-drama') {
            await prisma.aIModel.upsert({
                where: { id: 'model-sd-1' },
                update: {},
                create: {
                    id: 'model-sd-1',
                    name: '电影级分镜生成',
                    provider: 'wavespeed',
                    wavespeedModel: 'kling-v1',
                    pricePerCall: 2.0,
                    description: '根据剧本自动生成连贯分镜',
                    icon: 'Clapperboard',
                    color: 'from-brand-purple to-violet-500',
                    features: JSON.stringify(['剧本理解', '色彩一致性', '快手大模型']),
                    isHot: true,
                    groupId: group.id
                }
            })
        }

        if (group.slug === 'anime') {
            await prisma.aIModel.upsert({
                where: { id: 'model-an-1' },
                update: {},
                create: {
                    id: 'model-an-1',
                    name: '赛博朋克 2077 风',
                    provider: 'wavespeed',
                    wavespeedModel: 'stable-diffusion-xl',
                    pricePerCall: 0.8,
                    description: '霓虹灯、高度细节的赛博美学渲染',
                    icon: 'Cpu',
                    color: 'from-brand-pink to-purple-600',
                    features: JSON.stringify(['霓虹效果', '机械感', '高清']),
                    groupId: group.id
                }
            })
        }

        if (group.slug === 'universal') {
            await prisma.aIModel.upsert({
                where: { id: 'model-un-1' },
                update: {},
                create: {
                    id: 'model-un-1',
                    name: '全能图像大师',
                    provider: 'wavespeed',
                    wavespeedModel: 'fluxpro-v3',
                    pricePerCall: 1.0,
                    description: '目前最强的通用图像生成方案',
                    icon: 'Sparkles',
                    color: 'from-brand-blue to-cyan-400',
                    features: JSON.stringify(['高分辨率', '精准构图', '全能型']),
                    isHot: true,
                    groupId: group.id
                }
            })
        }
    }

    console.log('Seeding finished.')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
