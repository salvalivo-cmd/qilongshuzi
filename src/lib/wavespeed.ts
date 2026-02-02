// WaveSpeed AI API Tools
import { prisma } from './db'

// Key 状态类型
export type ApiKeyStatus = 'active' | 'insufficient' | 'invalid' | 'disabled'

// 余额不足错误消息关键词（WaveSpeed 返回 402 状态码）
const INSUFFICIENT_BALANCE_KEYWORDS = [
    'insufficient balance',
    'insufficient_balance',
    'balance is not enough',
    'not enough balance',
    'balance insufficient',
    'payment required',
    '余额不足'
]

// 无效 Key 错误消息关键词（WaveSpeed 返回 401 状态码）
const INVALID_KEY_KEYWORDS = [
    'unauthorized',
    'invalid api key',
    'invalid_api_key',
    'api key not found',
    'authentication failed',
    'invalid token'
]

// 频率限制或并发限制关键词（WaveSpeed 返回 HTTP 429 状态码）
const RATE_LIMIT_KEYWORDS = [
    'rate limit',
    'too many requests',
    'concurrency',
    'concurrent tasks',
    'per minute',
    'limit exceeded',
    'frequency'
]

/**
 * 获取一个可用的 API Key（支持多 Key 轮换）
 */
export async function getAvailableApiKey(excludeIds: string[] = []): Promise<{ id: string; apiKey: string } | null> {
    // 获取所有启用且状态为 active 的 Key
    const keys = await prisma.wavespeedApiKey.findMany({
        where: {
            isActive: true,
            status: 'active',
            id: { notIn: excludeIds }
        },
        orderBy: [
            { priority: 'desc' },    // 优先级高的优先
            { errorCount: 'asc' },   // 错误少的优先
            { lastUsed: 'asc' }      // 最久未使用的优先
        ]
    })

    if (keys.length === 0) {
        return null
    }

    // 从前 3 个（或全部）中随机选择一个，增加负载均衡
    const topKeys = keys.slice(0, Math.min(3, keys.length))
    const selectedKey = topKeys[Math.floor(Math.random() * topKeys.length)]

    return {
        id: selectedKey.id,
        apiKey: selectedKey.apiKey
    }
}

/**
 * 获取 WaveSpeed API Key（兼容旧的单 Key 模式）
 */
export async function getWaveSpeedApiKey(): Promise<string> {
    // 首先尝试从多 Key 表获取
    const multiKey = await getAvailableApiKey()
    if (multiKey) {
        return multiKey.apiKey
    }

    // 回退到旧的 SystemSetting 方式
    const setting = await prisma.systemSetting.findUnique({
        where: { key: 'wavespeed_api_key' }
    })

    if (!setting?.value) {
        throw new Error('WaveSpeed API Key not configured')
    }

    return setting.value
}

/**
 * 标记 Key 为失败状态
 */
export async function markKeyAsFailed(keyId: string, reason: 'insufficient' | 'invalid'): Promise<void> {
    await prisma.wavespeedApiKey.update({
        where: { id: keyId },
        data: {
            status: reason,
            errorCount: { increment: 1 },
            updatedAt: new Date()
        }
    })
    console.log(`[WaveSpeed] Key ${keyId} marked as ${reason}`)
}

/**
 * 更新 Key 最后使用时间并重置错误计数
 */
export async function markKeyAsUsed(keyId: string): Promise<void> {
    await prisma.wavespeedApiKey.update({
        where: { id: keyId },
        data: {
            lastUsed: new Date(),
            errorCount: 0  // 成功使用后重置错误计数
        }
    })
}

/**
 * 判断错误是否为余额不足（WaveSpeed 返回 HTTP 402）
 */
function isInsufficientBalanceError(statusCode: number, errorMessage: string): boolean {
    if (statusCode === 402) return true
    const lowerError = errorMessage.toLowerCase()
    return INSUFFICIENT_BALANCE_KEYWORDS.some(kw => lowerError.includes(kw.toLowerCase()))
}

/**
 * 判断错误是否为 Key 无效（WaveSpeed 返回 HTTP 401）
 */
function isInvalidKeyError(statusCode: number, errorMessage: string): boolean {
    if (statusCode === 401) return true
    const lowerError = errorMessage.toLowerCase()
    return INVALID_KEY_KEYWORDS.some(kw => lowerError.includes(kw.toLowerCase()))
}

/**
 * 判断错误是否为频率限制或并发限制（WaveSpeed 返回 HTTP 429）
 */
function isRateLimitError(statusCode: number, errorMessage: string): boolean {
    if (statusCode === 429) return true
    const lowerError = errorMessage.toLowerCase()
    return RATE_LIMIT_KEYWORDS.some(kw => lowerError.includes(kw.toLowerCase()))
}

/**
 * Call WaveSpeed API to create a task（支持多 Key 轮换）
 */
export async function createWaveSpeedTask(params: {
    modelUuid: string
    prompt: string
    image?: string
    parameters?: Record<string, any>
    enableBase64Output?: boolean
    _retryCount?: number  // 内部使用：重试次数
    _excludeKeyIds?: string[]  // 内部使用：排除的 Key ID
}): Promise<{ taskId: string }> {
    const { modelUuid, prompt, image, parameters = {}, enableBase64Output = false } = params
    const retryCount = params._retryCount ?? 0
    const excludeKeyIds = params._excludeKeyIds ?? []

    // 获取可用的 Key
    let keyInfo = await getAvailableApiKey(excludeKeyIds)

    // 如果没有可用的多 Key
    let apiKey: string
    let keyId: string | null = null

    if (keyInfo) {
        apiKey = keyInfo.apiKey
        keyId = keyInfo.id
    } else {
        // 如果已经尝试过重试且没有更多 Key，抛出错误
        if (excludeKeyIds.length > 0) {
            throw new Error('所有可用的 API Key 目前均达到使用限制或余额不足，请稍后重试')
        }

        // 回退到 SystemSetting (legacy)
        const setting = await prisma.systemSetting.findUnique({
            where: { key: 'wavespeed_api_key' }
        })
        if (!setting?.value) {
            throw new Error('WaveSpeed API Key not configured')
        }
        apiKey = setting.value
    }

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
        const error = await response.json().catch(() => ({}))
        const errorMessage = error.message || error.error || response.statusText
        const statusCode = response.status

        // 如果是 401/402/429 错误，不应该只是回退 mode，而应该进入轮换逻辑
        if (isInsufficientBalanceError(statusCode, errorMessage) ||
            isInvalidKeyError(statusCode, errorMessage) ||
            isRateLimitError(statusCode, errorMessage)) {
            // 继续下面的错误处理流程
        } else {
            console.warn('[WaveSpeed] BASE64 mode failed, falling back to URL mode')
            response = await attemptRequest(false)
        }
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        const errorMessage = error.message || error.error || response.statusText
        const statusCode = response.status

        // 最多尝试 5 次或 Key 数量上限
        if (retryCount < 5 && keyId) {
            // 1. 频率限制或并发限制 (HTTP 429) - 自动轮换但不标记失效
            if (isRateLimitError(statusCode, errorMessage)) {
                console.warn(`[WaveSpeed] Key ${keyId} 达到频率或并发限制 (HTTP ${statusCode})，正在尝试其他 Key...`)
                return createWaveSpeedTask({
                    ...params,
                    _retryCount: retryCount + 1,
                    _excludeKeyIds: [...excludeKeyIds, keyId]
                })
            }

            // 2. 余额不足 (HTTP 402) - 标记并轮换
            if (isInsufficientBalanceError(statusCode, errorMessage)) {
                console.warn(`[WaveSpeed] Key ${keyId} 余额不足 (HTTP ${statusCode})，正在标记并切换...`)
                await markKeyAsFailed(keyId, 'insufficient')
                return createWaveSpeedTask({
                    ...params,
                    _retryCount: retryCount + 1,
                    _excludeKeyIds: [...excludeKeyIds, keyId]
                })
            }

            // 3. Key 无效 (HTTP 401) - 标记并轮换
            if (isInvalidKeyError(statusCode, errorMessage)) {
                console.warn(`[WaveSpeed] Key ${keyId} 无效 (HTTP ${statusCode})，正在标记并切换...`)
                await markKeyAsFailed(keyId, 'invalid')
                return createWaveSpeedTask({
                    ...params,
                    _retryCount: retryCount + 1,
                    _excludeKeyIds: [...excludeKeyIds, keyId]
                })
            }
        }

        // 最终错误抛出
        if (isInsufficientBalanceError(statusCode, errorMessage)) {
            throw new Error('⚠️ WaveSpeed API 余额不足，请联系管理员或稍后重试')
        }

        if (isRateLimitError(statusCode, errorMessage)) {
            throw new Error('⚠️ WaveSpeed API 并发或频率超限，请稍后刷新重试')
        }

        throw new Error(
            `WaveSpeed API call failed: ${statusCode} ${errorMessage}`
        )
    }

    // 成功：更新 Key 使用时间
    if (keyId) {
        await markKeyAsUsed(keyId)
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
