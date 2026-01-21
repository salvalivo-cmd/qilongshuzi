'use client'

import { Loader2, Download, Play, Pause } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState, useRef } from 'react'
import { cn } from '@/lib/utils'

interface ResultViewerProps {
    status: 'idle' | 'processing' | 'completed' | 'failed'
    result?: {
        type: 'image' | 'video'
        url: string
        thumbnail?: string
    }
    error?: string
    estimatedTime?: number
}

export function ResultViewer({
    status,
    result,
    error,
    estimatedTime = 5
}: ResultViewerProps) {
    const [isPlaying, setIsPlaying] = useState(false)
    const videoRef = useRef<HTMLVideoElement>(null)

    const handlePlayPause = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause()
            } else {
                videoRef.current.play()
            }
            setIsPlaying(!isPlaying)
        }
    }

    const handleDownload = async () => {
        if (!result?.url) return

        try {
            let blob: Blob

            // 检测是否为BASE64 data URI
            if (result.url.startsWith('data:')) {
                // BASE64 格式：直接从 data URI 创建 blob
                const response = await fetch(result.url)
                blob = await response.blob()
            } else {
                // URL 格式：通过网络请求获取
                const response = await fetch(result.url)
                blob = await response.blob()
            }

            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url

            // 尝试从 URL 中提取原始文件名（针对代理链接）
            let downloadName = `wavespeed-${Date.now()}.${result.type === 'image' ? 'png' : 'mp4'}`
            if (result.url.includes('/api/proxy?url=')) {
                try {
                    const originalUrl = new URLSearchParams(result.url.split('?')[1]).get('url')
                    if (originalUrl) {
                        const extractedName = originalUrl.split('/').pop()
                        if (extractedName) downloadName = extractedName
                    }
                } catch (e) {
                    console.error('解析代理文件名失败:', e)
                }
            }

            a.download = downloadName
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            window.URL.revokeObjectURL(url)
        } catch (error) {
            console.error('下载失败:', error)
        }
    }

    // 空状态
    if (status === 'idle') {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <svg
                        className="w-8 h-8 text-muted-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-medium mb-2">输入内容开始生成</h3>
                <p className="text-sm text-muted-foreground">
                    填写左侧表单并点击生成按钮启动
                </p>
            </div>
        )
    }

    // 生成中
    if (status === 'processing') {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
                <h3 className="text-lg font-medium mb-2">正在生成中...</h3>
                <p className="text-sm text-muted-foreground">
                    预计剩余时间: {estimatedTime} 秒
                </p>
                <div className="w-64 h-2 bg-muted rounded-full mt-4 overflow-hidden">
                    <div className="h-full bg-primary animate-pulse" style={{ width: '60%' }} />
                </div>
            </div>
        )
    }

    // 失败
    if (status === 'failed') {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                    <svg
                        className="w-8 h-8 text-red-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-medium mb-2">生成失败</h3>
                <p className="text-sm text-red-500 mb-3">{error || '未知错误'}</p>
                <p className="text-xs text-green-500 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    费用已自动退还到您的账户
                </p>
            </div>
        )
    }

    // 完成 - 图片
    if (result?.type === 'image') {
        return (
            <div className="relative group h-full">
                <img
                    src={result.url}
                    alt="生成的图片"
                    className="w-full h-full object-contain rounded-lg"
                />
                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                        size="sm"
                        onClick={handleDownload}
                        className="bg-black/70 hover:bg-black/90"
                    >
                        <Download className="w-4 h-4 mr-2" />
                        下载图片
                    </Button>
                </div>
            </div>
        )
    }

    // 完成 - 视频
    if (result?.type === 'video') {
        return (
            <div className="relative group h-full">
                <video
                    ref={videoRef}
                    src={result.url}
                    poster={result.thumbnail}
                    className="w-full h-full object-contain rounded-lg"
                    controls
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                />
                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                    <Button
                        size="sm"
                        onClick={handlePlayPause}
                        className="bg-black/70 hover:bg-black/90"
                    >
                        {isPlaying ? (
                            <>
                                <Pause className="w-4 h-4 mr-2" />
                                暂停
                            </>
                        ) : (
                            <>
                                <Play className="w-4 h-4 mr-2" />
                                播放
                            </>
                        )}
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleDownload}
                        className="bg-black/70 hover:bg-black/90"
                    >
                        <Download className="w-4 h-4 mr-2" />
                        下载视频
                    </Button>
                </div>
            </div>
        )
    }

    return null
}
