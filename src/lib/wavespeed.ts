// WaveSpeed AI API Tools
import { prisma } from './db'

/**
 * Get WaveSpeed API Key
 */
export async function getWaveSpeedApiKey(): Promise<string> {
    const setting = await prisma.systemSetting.findUnique({
        where: { key: 'wavespeed_api_key' }
    })

    if (!setting?.value) {
        throw new Error('WaveSpeed API Key not configured')
    }

    return setting.value
}

/**
 * Call WaveSpeed API to create a task
 */
export async function createWaveSpeedTask(params: {
    modelUuid: string
    prompt: string
    image?: string
    parameters?: Record<string, any>
    enableBase64Output?: boolean
}): Promise<{ taskId: string }> {
    const apiKey = await getWaveSpeedApiKey()
    const { modelUuid, prompt, image, parameters = {}, enableBase64Output = false } = params

    // Internal function to attempt request
    const attemptRequest = async (useBase64: boolean) => {
        return fetch(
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
                    ...parameters,
                    ...(useBase64 && { enable_base64_output: true })
                })
            }
        )
    }

    // First attempt (may include BASE64 param)
    let response = await attemptRequest(enableBase64Output)

    // If BASE64 was enabled but request failed, fallback to URL mode
    if (!response.ok && enableBase64Output) {
        console.warn('[WaveSpeed] BASE64 mode failed, falling back to URL mode')
        response = await attemptRequest(false)
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(
            `WaveSpeed API call failed: ${response.status} ${error.message || response.statusText}`
        )
    }

    const data = await response.json()
    console.log('WaveSpeed create task response:', JSON.stringify(data, null, 2))

    // WaveSpeed API response format: { code: 200, data: { id: '...' } }
    const taskId = data.data?.id || data.task_id || data.id
    console.log('Extracted taskId:', taskId)
    return { taskId }
}

/**
 * Query WaveSpeed task status
 */
export async function getWaveSpeedTaskStatus(taskId: string): Promise<{
    status: 'processing' | 'completed' | 'failed'
    result?: {
        type: 'image' | 'video'
        url: string
        isBase64?: boolean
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
        throw new Error(`Failed to get task status: ${response.status}`)
    }

    const data = await response.json()
    console.log('WaveSpeed API response:', JSON.stringify(data, null, 2))

    const taskData = data.data || data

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
        url: (() => {
            const output = taskData.outputs[0]
            const isBase64 = typeof output === 'string' && !output.startsWith('http')
            if (isBase64 && !taskData.model?.includes('video')) {
                // 如果已经有 data: 前缀，直接返回，否则添加前缀
                return output.startsWith('data:') ? output : `data:image/png;base64,${output}`
            }

            // 如果是第三方链接 (CloudFront)，使用我们的 API Proxy 转发
            if (typeof output === 'string' && output.startsWith('http')) {
                return `/api/proxy?url=${encodeURIComponent(output)}`
            }

            return output
        })(),
        isBase64: typeof taskData.outputs[0] === 'string' && !taskData.outputs[0].startsWith('http'),
        thumbnail: taskData.thumbnail_url?.startsWith('http')
            ? `/api/proxy?url=${encodeURIComponent(taskData.thumbnail_url)}`
            : taskData.thumbnail_url
    } : undefined

    return {
        status,
        result,
        error: taskData.error || data.error_message
    }
}
