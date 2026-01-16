'use client'

import { useState, useCallback } from 'react'
import { Upload, X, Image as ImageIcon, CheckCircle, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ImageUploadProps {
    value?: string
    onChange: (base64: string | null) => void
    maxSize?: number // 字节
    className?: string
}

export function ImageUpload({
    value,
    onChange,
    maxSize = 5 * 1024 * 1024, // 默认5MB
    className
}: ImageUploadProps) {
    const [dragActive, setDragActive] = useState(false)
    const [error, setError] = useState<string>('')
    const [uploading, setUploading] = useState(false)

    const handleFile = useCallback((file: File) => {
        setError('')
        setUploading(true)

        // 检查文件类型
        if (!file.type.startsWith('image/')) {
            setError('请上传图片文件')
            setUploading(false)
            return
        }

        // 检查文件大小
        if (file.size > maxSize) {
            setError(`图片大小不能超过 ${(maxSize / 1024 / 1024).toFixed(0)}MB`)
            setUploading(false)
            return
        }

        // 转换为 Base64
        const reader = new FileReader()
        reader.onload = (e) => {
            const base64 = e.target?.result as string
            onChange(base64)
            setUploading(false)
        }
        reader.onerror = () => {
            setError('读取文件失败，请重试')
            setUploading(false)
        }
        reader.readAsDataURL(file)
    }, [maxSize, onChange])

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true)
        } else if (e.type === 'dragleave') {
            setDragActive(false)
        }
    }, [])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0])
        }
    }, [handleFile])

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault()
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0])
        }
    }, [handleFile])

    const handleRemove = useCallback(() => {
        onChange(null)
        setError('')
    }, [onChange])

    return (
        <div className={cn('w-full', className)}>
            {value ? (
                /* 上传成功状态 - 显示缩略图 */
                <div className="relative group rounded-lg overflow-hidden border-2 border-green-500/50 bg-slate-900/50">
                    {/* 成功标识 */}
                    <div className="absolute top-2 left-2 z-10 flex items-center gap-1.5 bg-green-500/90 text-white text-xs px-2 py-1 rounded-full">
                        <CheckCircle className="w-3 h-3" />
                        上传成功
                    </div>
                    {/* 缩略图 */}
                    <img
                        src={value}
                        alt="已上传的图片"
                        className="w-full h-48 object-cover"
                    />
                    {/* 图片信息和删除按钮 */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                            onClick={handleRemove}
                            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                            <X className="w-4 h-4" />
                            删除图片
                        </button>
                    </div>
                </div>
            ) : error ? (
                /* 上传失败状态 */
                <div className="border-2 border-dashed border-red-500 rounded-lg p-6 text-center bg-red-500/10">
                    <AlertCircle className="w-10 h-10 mx-auto mb-3 text-red-400" />
                    <p className="text-sm text-red-400 font-medium mb-1">上传失败</p>
                    <p className="text-xs text-red-400/80 mb-3">{error}</p>
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm rounded-lg cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        重新上传
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleChange}
                            className="hidden"
                        />
                    </label>
                </div>
            ) : (
                /* 默认上传状态 */
                <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={cn(
                        'relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all',
                        dragActive ? 'border-purple-500 bg-purple-500/10' : 'border-slate-600 hover:border-purple-500/50 bg-slate-900/30',
                        uploading && 'pointer-events-none opacity-60'
                    )}
                >
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={uploading}
                    />
                    <div className="flex flex-col items-center gap-3">
                        {uploading ? (
                            <>
                                <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                                <p className="text-sm text-slate-400">正在处理...</p>
                            </>
                        ) : dragActive ? (
                            <>
                                <Upload className="w-10 h-10 text-purple-400" />
                                <p className="text-sm font-medium text-purple-400">释放鼠标上传</p>
                            </>
                        ) : (
                            <>
                                <ImageIcon className="w-10 h-10 text-slate-500" />
                                <div>
                                    <p className="text-sm font-medium text-slate-300">拖拽图片或点击上传</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        支持 JPG, PNG, GIF (最大 {(maxSize / 1024 / 1024).toFixed(0)}MB)
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}