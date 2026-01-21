import { NextRequest, NextResponse } from 'next/server'

/**
 * CloudFront 资源代理接口
 * 解决中国大陆用户访问 CloudFront 慢或无法访问的问题
 */
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const targetUrl = searchParams.get('url')

    if (!targetUrl) {
        return new NextResponse('Missing url parameter', { status: 400 })
    }

    try {
        // 校验是否为合法 URL
        const url = new URL(targetUrl)

        // 发起请求抓取资源
        const response = await fetch(targetUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        })

        if (!response.ok) {
            return new NextResponse(`Failed to fetch source: ${response.statusText}`, { status: response.status })
        }

        // 获取原始内容类型
        const contentType = response.headers.get('content-type') || 'application/octet-stream'

        // 设置响应头，允许流式传输并增加缓存
        const headers = new Headers()
        headers.set('Content-Type', contentType)
        headers.set('Cache-Control', 'public, max-age=31536000, immutable') // 长期缓存资源

        // 提取文件名用于下载
        const filename = targetUrl.split('/').pop() || 'file'
        headers.set('Content-Disposition', `inline; filename="${filename}"`)

        // 如果是视频，支持分片请求 (Range) - 这里简单处理，Next.js App Router 默认支持 Web Stream
        if (response.headers.get('accept-ranges')) {
            headers.set('Accept-Ranges', 'bytes')
        }
        if (response.headers.get('content-length')) {
            headers.set('Content-Length', response.headers.get('content-length')!)
        }

        return new NextResponse(response.body, {
            status: 200,
            headers,
        })

    } catch (error) {
        console.error('[PROXY_ERROR]', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
