'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { ImageUpload } from '@/components/ImageUpload'
import { ResultViewer } from '@/components/ResultViewer'
import { Play, RotateCcw, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface InputConfig {
    name: string
    type: 'text' | 'textarea' | 'image' | 'select' | 'slider' | 'number' | 'checkbox'
    label: string
    required?: boolean
    placeholder?: string
    options?: Array<string | { value: string | number; label: string }>
    default?: any
    min?: number
    max?: number
    step?: number
    description?: string
    maxSize?: number
    accept?: string
}

interface UIConfig {
    inputs: InputConfig[]
    outputType: 'image' | 'video'
    durationPricing?: {
        enabled: boolean
        priceField?: string
        prices: Record<string, number>
        defaultPrice?: number
    }
}

interface WaveSpeedGeneratorProps {
    modelId: string
    modelName: string
    uiConfig: string | null
    pricePerCall: number
}

export function WaveSpeedGenerator({
    modelId,
    modelName,
    uiConfig,
    pricePerCall
}: WaveSpeedGeneratorProps) {
    const [formValues, setFormValues] = useState<Record<string, any>>({})
    const [generating, setGenerating] = useState(false)
    const [taskId, setTaskId] = useState<string | null>(null)
    const [status, setStatus] = useState<'idle' | 'processing' | 'completed' | 'failed'>('idle')
    const [result, setResult] = useState<any>(null)
    const [error, setError] = useState<string>('')
    const [estimatedTime, setEstimatedTime] = useState(5)

    // 解析 UI 配置
    const parsedConfig: UIConfig | null = (() => {
        if (!uiConfig) return null
        try {
            return JSON.parse(uiConfig)
        } catch {
            return null
        }
    })()

    // 计算实际价格（支持时长定价）
    const getActualPrice = (): number => {
        if (!parsedConfig?.durationPricing?.enabled) return pricePerCall

        const priceField = parsedConfig.durationPricing.priceField || 'duration'
        const durationValue = formValues[priceField]

        if (durationValue !== undefined) {
            const durationKey = String(durationValue)
            const price = parsedConfig.durationPricing.prices?.[durationKey]
            if (price !== undefined) return price
        }

        return parsedConfig.durationPricing.defaultPrice ?? pricePerCall
    }

    // 初始化默认值 - 只在首次渲染时执行
    useEffect(() => {
        if (parsedConfig && Object.keys(formValues).length === 0) {
            const defaults: Record<string, any> = {}
            parsedConfig.inputs.forEach(input => {
                if (input.default !== undefined) {
                    defaults[input.name] = input.default
                } else if (input.options && input.options.length > 0) {
                    const firstOption = input.options[0]
                    defaults[input.name] = typeof firstOption === 'object' ? firstOption.value : firstOption
                }
            })
            setFormValues(defaults)
        }
    }, [])

    // 轮询任务状态
    useEffect(() => {
        if (!taskId || status !== 'processing') return

        console.log('开始轮询任务状态,taskId:', taskId, 'status:', status)

        const pollStatus = async () => {
            try {
                console.log('正在轮询...', taskId)
                const res = await fetch(`/api/wavespeed/status/${taskId}`)
                const data = await res.json()
                console.log('轮询响应:', data)

                if (data.status === 'completed') {
                    setStatus('completed')
                    setResult(data.result)
                    setGenerating(false)
                    toast.success('生成完成！')
                } else if (data.status === 'failed') {
                    setStatus('failed')
                    setError(data.error || '生成失败')
                    setGenerating(false)
                    toast.error(data.error || '生成失败', {
                        description: '费用已自动退还到您的账户'
                    })
                }
            } catch (err) {
                console.error('轮询错误:', err)
            }
        }

        const interval = setInterval(pollStatus, 30000) // 30秒轮询一次
        return () => clearInterval(interval)
    }, [taskId, status])

    const handleGenerate = async () => {
        // 验证必填项
        if (parsedConfig) {
            for (const input of parsedConfig.inputs) {
                if (input.required && !formValues[input.name]) {
                    toast.error(`请填写 ${input.label}`)
                    return
                }
            }
        }

        setGenerating(true)
        setStatus('processing')
        setResult(null)
        setError('')

        try {
            // 分离 prompt、image 和其他参数
            const { prompt, image, ...parameters } = formValues

            const res = await fetch('/api/wavespeed/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    modelId,
                    prompt: prompt || '',
                    image,
                    parameters
                })
            })

            const data = await res.json()
            console.log('生成 API 响应:', data)

            if (res.ok) {
                console.log('任务创建成功，taskId:', data.taskId)
                setTaskId(data.taskId)
                setEstimatedTime(data.estimatedTime || 5)
                // 确保状态是 processing，这样轮询才会启动
                setStatus('processing')
                toast.success(`任务已开始，消耗 ${data.cost} 点`)
            } else {
                console.error('任务创建失败:', data.error)
                setStatus('failed')
                setError(data.error)
                toast.error(data.error || '生成失败')
                setGenerating(false)
            }
        } catch (err: any) {
            setStatus('failed')
            setError(err.message || '网络错误')
            toast.error('网络错误，请重试')
            setGenerating(false)
        }
    }

    const handleReset = () => {
        setFormValues({})
        setStatus('idle')
        setResult(null)
        setError('')
        setTaskId(null)
        setGenerating(false)
        // 重新初始化默认值
        if (parsedConfig) {
            const defaults: Record<string, any> = {}
            parsedConfig.inputs.forEach(input => {
                if (input.default !== undefined) {
                    defaults[input.name] = input.default
                }
            })
            setFormValues(defaults)
        }
    }

    if (!parsedConfig) {
        return (
            <div className="text-center text-slate-400 py-8">
                <p>模型配置错误，请联系管理员</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 左侧：输入区 */}
            <div className="space-y-4">
                {parsedConfig.inputs.map((input) => (
                    <div key={input.name} className="space-y-2">
                        <Label className="text-slate-300">
                            {input.label} {input.required && <span className="text-red-400">*</span>}
                        </Label>

                        {/* 文本输入 */}
                        {input.type === 'text' && (
                            <Input
                                value={formValues[input.name] || ''}
                                onChange={(e) => setFormValues({ ...formValues, [input.name]: e.target.value })}
                                placeholder={input.placeholder}
                                className="bg-slate-900/50 border-slate-700 text-white"
                            />
                        )}

                        {/* 多行文本 */}
                        {input.type === 'textarea' && (
                            <Textarea
                                value={formValues[input.name] || ''}
                                onChange={(e) => setFormValues({ ...formValues, [input.name]: e.target.value })}
                                placeholder={input.placeholder}
                                rows={4}
                                className="bg-slate-900/50 border-slate-700 text-white resize-none"
                            />
                        )}

                        {/* 图片上传 */}
                        {input.type === 'image' && (
                            <ImageUpload
                                value={formValues[input.name]}
                                onChange={(base64) => setFormValues({ ...formValues, [input.name]: base64 })}
                                maxSize={input.maxSize}
                            />
                        )}

                        {/* 下拉选择 */}
                        {input.type === 'select' && input.options && (
                            <Select
                                value={formValues[input.name]?.toString()}
                                onValueChange={(v) => setFormValues({ ...formValues, [input.name]: v })}
                            >
                                <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-700">
                                    {input.options.map((opt, idx) => {
                                        const value = typeof opt === 'object' ? opt.value : opt
                                        const label = typeof opt === 'object' ? opt.label : opt
                                        // 显示时长对应的价格
                                        const showPrice = input.name === 'duration' &&
                                            parsedConfig?.durationPricing?.enabled &&
                                            parsedConfig.durationPricing.prices?.[String(value)]
                                        const priceLabel = showPrice
                                            ? ` (${parsedConfig!.durationPricing!.prices[String(value)]} 点)`
                                            : ''
                                        return (
                                            <SelectItem key={idx} value={value.toString()} className="text-white hover:bg-slate-800">
                                                {label}{priceLabel}
                                            </SelectItem>
                                        )
                                    })}
                                </SelectContent>
                            </Select>
                        )}

                        {/* 滑块 */}
                        {input.type === 'slider' && (
                            <div className="space-y-2">
                                <Slider
                                    value={[formValues[input.name] || input.default || input.min || 0]}
                                    onValueChange={([v]) => setFormValues({ ...formValues, [input.name]: v })}
                                    min={input.min}
                                    max={input.max}
                                    step={input.step}
                                    className="w-full"
                                />
                                <div className="text-sm text-slate-400 text-right">
                                    {formValues[input.name] || input.default || input.min || 0}
                                </div>
                            </div>
                        )}

                        {/* 数字输入 */}
                        {input.type === 'number' && (
                            <Input
                                type="number"
                                value={formValues[input.name] || ''}
                                onChange={(e) => setFormValues({ ...formValues, [input.name]: parseInt(e.target.value) })}
                                placeholder={input.placeholder}
                                min={input.min}
                                max={input.max}
                                className="bg-slate-900/50 border-slate-700 text-white"
                            />
                        )}

                        {/* 复选框 */}
                        {input.type === 'checkbox' && (
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    checked={formValues[input.name] || false}
                                    onCheckedChange={(checked) => setFormValues({ ...formValues, [input.name]: checked })}
                                />
                                <span className="text-sm text-slate-400">{input.description}</span>
                            </div>
                        )}

                        {/* 说明文字 */}
                        {input.description && input.type !== 'checkbox' && (
                            <p className="text-xs text-slate-500">{input.description}</p>
                        )}
                    </div>
                ))}

                {/* 操作按钮 */}
                <div className="flex gap-3 pt-4">
                    <Button
                        variant="outline"
                        onClick={handleReset}
                        disabled={generating}
                        className="border-slate-700 text-slate-300"
                    >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        重置
                    </Button>
                    <Button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    >
                        {generating ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                生成中...
                            </>
                        ) : (
                            <>
                                <Play className="w-4 h-4 mr-2" />
                                开始生成 - 消耗 {getActualPrice()} 点
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* 右侧：输出区 */}
            <div className="min-h-[500px]">
                <ResultViewer
                    status={status}
                    result={result}
                    error={error}
                    estimatedTime={estimatedTime}
                />
            </div>
        </div>
    )
}
