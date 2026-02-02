// 更新 Sora2 模型的 uiConfig，添加 enable_safety_checker 选项
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function updateSora2Config() {
    try {
        // 查找所有 WaveSpeed 模型中包含 sora 的模型
        const models = await prisma.aIModel.findMany({
            where: {
                provider: 'wavespeed',
                OR: [
                    { wavespeedModel: { contains: 'sora', mode: 'insensitive' } },
                    { name: { contains: 'sora', mode: 'insensitive' } }
                ]
            }
        })

        console.log(`找到 ${models.length} 个 Sora 相关模型`)

        for (const model of models) {
            console.log(`\n处理模型: ${model.name} (${model.id})`)
            console.log(`当前 uiConfig: ${model.uiConfig?.substring(0, 100)}...`)

            let config: any = {}

            // 解析现有配置
            if (model.uiConfig) {
                try {
                    config = JSON.parse(model.uiConfig)
                } catch {
                    console.log('  配置解析失败，创建新配置')
                    config = { inputs: [], outputType: 'video' }
                }
            } else {
                config = { inputs: [], outputType: 'video' }
            }

            // 确保 inputs 数组存在
            if (!Array.isArray(config.inputs)) {
                config.inputs = []
            }

            // 检查是否已存在 enable_safety_checker
            const hasOption = config.inputs.some((input: any) => input.name === 'enable_safety_checker')

            if (hasOption) {
                console.log('  已存在 enable_safety_checker 选项，跳过')
                continue
            }

            // 添加 enable_safety_checker 选项
            config.inputs.push({
                name: 'enable_safety_checker',
                type: 'checkbox',
                label: '启用安全检查器',
                default: true,
                description: '禁用后可生成无内容限制的视频'
            })

            // 更新数据库
            await prisma.aIModel.update({
                where: { id: model.id },
                data: { uiConfig: JSON.stringify(config) }
            })

            console.log(`  ✅ 已更新模型配置`)
        }

        console.log('\n全部完成！')
    } catch (error) {
        console.error('更新失败:', error)
    } finally {
        await prisma.$disconnect()
    }
}

updateSora2Config()
