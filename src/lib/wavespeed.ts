// WaveSpeed AI API 工具函数
import { prisma } from './prisma'

/**
 * 获取 WaveSpeed API Key
 */
export async function getWaveSpeedApiKey(): Promise<string> {
    const setting = await prisma.systemSetting.findUnique({
        where: { key: 'wavespeed_api_key' }
    })

    if (!setting?.value) {
        throw new Error('WaveSpeed API Key 未配置')
    }

    return setting.value
}

/**
 * 调用 WaveSpeed API 生成任务
 */
export async function createWaveSpeedTask(params: {
    modelUuid: string
    prompt: string
    image?: string
    parameters?: Record<string, any>
}): Promise<{ taskId: string }> {
    const apiKey = await getWaveSpeedApiKey()
    const { modelUuid, prompt, image, parameters = {} } = params

    const response = await fetch(
        `https://api.wavespeed.ai/api/v3/${modelUuid}`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt,
                ...(image && { image }),
                ...parameters
            })
        }
    )

    if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(
            `WaveSpeed API 调用失败: ${response.status} ${error.message || response.statusText}`
        )
    }

    const data = await response.json()
    console.log('WaveSpeed 创建任务响应:', JSON.stringify(data, null, 2))

    // WaveSpeed API 返回格式: { code: 200, data: { id: '...' } }
    const taskId = data.data?.id || data.task_id || data.id
    console.log('提取的 taskId:', taskId)
    return { taskId }
}

/**
 * 查询 WaveSpeed 任务状态
 */
export async function getWaveSpeedTaskStatus(taskId: string): Promise<{
    status: 'processing' | 'completed' | 'failed'
    result?: {
        type: 'image' | 'video'
        url: string
        thumbnail?: string
    }
    error?: string
}> {
    const apiKey = await getWaveSpeedApiKey()

    const response = await fetch(
        `https://api.wavespeed.ai/api/v3/predictions/${taskId}/result`,
        {
            headers: {
                'Authorization': `Bearer ${apiKey}`
            }
        }
    )

    if (!response.ok) {
        throw new Error(`查询任务状态失败: ${response.status}`)
    }

    const data = await response.json()

    // 调试：输出原始响应数据
    console.log('WaveSpeed API 响应:', JSON.stringify(data, null, 2))

    // WaveSpeed API 返回格式: { data: { status: '...', outputs: [...] } }
    const taskData = data.data || data

    // 映射 WaveSpeed 的状态到我们的格式
    let status: 'processing' | 'completed' | 'failed'
    if (taskData.status === 'succeeded' || taskData.status === 'completed') {
        status = 'completed'
    } else if (taskData.status === 'failed' || taskData.status === 'error') {
        status = 'failed'
    } else {
        status = 'processing'
    }

    const result = status === 'completed' && taskData.outputs && taskData.outputs.length > 0 ? {
        type: taskData.model?.includes('video') ? 'video' as const : 'image' as const,
        url: taskData.outputs[0],
        thumbnail: taskData.thumbnail_url
    } : undefined

    return {
        status,
        result,
        error: taskData.error || data.error_message
    }
}
