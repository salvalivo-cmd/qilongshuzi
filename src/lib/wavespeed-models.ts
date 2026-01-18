/**
 * WaveSpeed Model Configuration Presets
 * Based on WaveSpeed official website model parameters
 */

export interface ModelInputConfig {
    name: string
    type: 'textarea' | 'text' | 'image' | 'select' | 'slider' | 'number' | 'checkbox'
    label: string
    required?: boolean
    placeholder?: string
    description?: string
    options?: { value: string; label: string }[]
    min?: number
    max?: number
    step?: number
    default?: any
}

// 时长定价配置
export interface DurationPricing {
    enabled: boolean
    priceField?: string  // 默认为 'duration'
    prices: Record<string, number>  // 如 { "5": 10, "10": 18 }
    defaultPrice?: number  // 默认价格（当找不到对应时长时使用）
}

export interface ModelConfig {
    inputs: ModelInputConfig[]
    outputType: 'image' | 'video'
    durationPricing?: DurationPricing  // 可选的时长定价配置
}

// Model configuration presets - matching WaveSpeed website exactly
export const wavespeedModelConfigs: Record<string, ModelConfig> = {
    // OpenAI Sora 2 Image-to-Video
    'openai/sora-2/image-to-video': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video content...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            },
            {
                name: 'duration',
                type: 'select',
                label: 'duration',
                options: [
                    { value: '4', label: '4' },
                    { value: '8', label: '8' },
                    { value: '12', label: '12' }
                ],
                default: '4',
                required: false
            }
        ],
        outputType: 'video'
    },

    // OpenAI Sora 2 Text-to-Video
    'openai/sora-2/text-to-video': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video you want to generate...'
            },
            {
                name: 'duration',
                type: 'select',
                label: 'duration',
                options: [
                    { value: '4', label: '4' },
                    { value: '8', label: '8' },
                    { value: '12', label: '12' }
                ],
                default: '4',
                required: false
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '1:1', label: '1:1' }
                ],
                default: '16:9',
                required: false
            }
        ],
        outputType: 'video'
    },

    // Google Nano Banana Edit
    'google/nano-banana/edit': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the edit you want...'
            },
            {
                name: 'images',
                type: 'image',
                label: 'images',
                required: true
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '4:3', label: '4:3' },
                    { value: '3:4', label: '3:4' }
                ],
                default: '1:1',
                required: false
            },
            {
                name: 'output_format',
                type: 'select',
                label: 'output_format',
                options: [
                    { value: 'png', label: 'png' },
                    { value: 'jpeg', label: 'jpeg' },
                    { value: 'webp', label: 'webp' }
                ],
                default: 'png',
                required: false
            }
        ],
        outputType: 'image'
    },

    // Google Nano Banana Text-to-Image
    'google/nano-banana/text-to-image': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '4:3', label: '4:3' },
                    { value: '3:4', label: '3:4' }
                ],
                default: '1:1',
                required: false
            },
            {
                name: 'output_format',
                type: 'select',
                label: 'output_format',
                options: [
                    { value: 'png', label: 'png' },
                    { value: 'jpeg', label: 'jpeg' },
                    { value: 'webp', label: 'webp' }
                ],
                default: 'png',
                required: false
            }
        ],
        outputType: 'image'
    },

    // Kling v1.5 Pro Image-to-Video
    'kling/v1-5/pro/image-to-video': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video motion...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            },
            {
                name: 'duration',
                type: 'select',
                label: 'duration',
                options: [
                    { value: '5', label: '5' },
                    { value: '10', label: '10' }
                ],
                default: '5',
                required: false
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '1:1', label: '1:1' }
                ],
                default: '16:9',
                required: false
            }
        ],
        outputType: 'video'
    },

    // Flux Schnell
    'flux/schnell': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '4:3', label: '4:3' },
                    { value: '3:4', label: '3:4' }
                ],
                default: '1:1',
                required: false
            },
            {
                name: 'num_outputs',
                type: 'select',
                label: 'num_outputs',
                options: [
                    { value: '1', label: '1' },
                    { value: '2', label: '2' },
                    { value: '4', label: '4' }
                ],
                default: '1',
                required: false
            }
        ],
        outputType: 'image'
    },

    // Flux Pro v1.1
    'flux-pro/v1.1': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '21:9', label: '21:9' }
                ],
                default: '1:1',
                required: false
            },
            {
                name: 'seed',
                type: 'number',
                label: 'seed',
                placeholder: 'Random if empty',
                required: false
            },
            {
                name: 'guidance_scale',
                type: 'slider',
                label: 'guidance_scale',
                min: 1,
                max: 10,
                step: 0.5,
                default: 3.5,
                required: false
            }
        ],
        outputType: 'image'
    },

    // MiniMax Video-01
    'minimax/video-01': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video content...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: false
            },
            {
                name: 'model',
                type: 'select',
                label: 'model',
                options: [
                    { value: 'video-01', label: 'video-01' },
                    { value: 'video-01-hd', label: 'video-01-hd' }
                ],
                default: 'video-01',
                required: false
            }
        ],
        outputType: 'video'
    },

    // Stability SD 3.5 Large
    'stability/sd-3.5-large': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'negative_prompt',
                type: 'textarea',
                label: 'negative_prompt',
                placeholder: 'What you do not want...',
                required: false
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' }
                ],
                default: '1:1',
                required: false
            },
            {
                name: 'cfg_scale',
                type: 'slider',
                label: 'cfg_scale',
                min: 1,
                max: 15,
                step: 0.5,
                default: 7,
                required: false
            },
            {
                name: 'seed',
                type: 'number',
                label: 'seed',
                placeholder: 'Random if empty',
                required: false
            }
        ],
        outputType: 'image'
    },

    // ========================================
    // Kling Models
    // ========================================

    // Kling O1 (Omni One) Text-to-Video
    'kling/o1/text-to-video': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video you want to generate...'
            },
            {
                name: 'duration',
                type: 'select',
                label: 'duration',
                options: [
                    { value: '5', label: '5' },
                    { value: '10', label: '10' }
                ],
                default: '5',
                required: false
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '1:1', label: '1:1' }
                ],
                default: '16:9',
                required: false
            }
        ],
        outputType: 'video'
    },

    // Kling O1 Image-to-Video
    'kling/o1/image-to-video': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video motion...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            },
            {
                name: 'duration',
                type: 'select',
                label: 'duration',
                options: [
                    { value: '5', label: '5' },
                    { value: '10', label: '10' }
                ],
                default: '5',
                required: false
            }
        ],
        outputType: 'video'
    },

    // ========================================
    // Google Models
    // ========================================

    // Google Veo 3.1 Text-to-Video
    'google/veo-3.1/text-to-video': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video you want to generate...'
            },
            {
                name: 'duration',
                type: 'select',
                label: 'duration',
                options: [
                    { value: '5', label: '5' },
                    { value: '8', label: '8' }
                ],
                default: '5',
                required: false
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '1:1', label: '1:1' }
                ],
                default: '16:9',
                required: false
            }
        ],
        outputType: 'video'
    },

    // Google Veo 3.1 Image-to-Video
    'google/veo-3.1/image-to-video': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video motion...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            },
            {
                name: 'duration',
                type: 'select',
                label: 'duration',
                options: [
                    { value: '5', label: '5' },
                    { value: '8', label: '8' }
                ],
                default: '5',
                required: false
            }
        ],
        outputType: 'video'
    },

    // Google Nano Banana Pro Edit
    'google/nano-banana-pro/edit': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the edit you want...'
            },
            {
                name: 'images',
                type: 'image',
                label: 'images',
                required: true
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '4:3', label: '4:3' },
                    { value: '3:4', label: '3:4' }
                ],
                default: '1:1',
                required: false
            }
        ],
        outputType: 'image'
    },

    // Google Nano Banana Pro Text-to-Image
    'google/nano-banana-pro/text-to-image': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '4:3', label: '4:3' },
                    { value: '3:4', label: '3:4' }
                ],
                default: '1:1',
                required: false
            }
        ],
        outputType: 'image'
    },

    // ========================================
    // Wan Models (Alibaba)
    // ========================================

    // Wan 2.5 Text-to-Video
    'wan/2.5/text-to-video': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video you want to generate...'
            },
            {
                name: 'duration',
                type: 'select',
                label: 'duration',
                options: [
                    { value: '5', label: '5' },
                    { value: '10', label: '10' }
                ],
                default: '5',
                required: false
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '1:1', label: '1:1' }
                ],
                default: '16:9',
                required: false
            }
        ],
        outputType: 'video'
    },

    // Wan 2.5 Image-to-Video
    'wan/2.5/image-to-video': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video motion...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            },
            {
                name: 'duration',
                type: 'select',
                label: 'duration',
                options: [
                    { value: '5', label: '5' },
                    { value: '10', label: '10' }
                ],
                default: '5',
                required: false
            }
        ],
        outputType: 'video'
    },

    // WaveSpeedAI Wan 2.2 Image-to-Video
    'wavespeed-ai/wan-2.2/i2v-720p': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video motion...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            }
        ],
        outputType: 'video'
    },

    // ========================================
    // ByteDance Models
    // ========================================

    // Seedream v4 Text-to-Image
    'bytedance/seedream-v4': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '4:3', label: '4:3' },
                    { value: '3:4', label: '3:4' }
                ],
                default: '1:1',
                required: false
            }
        ],
        outputType: 'image'
    },

    // Seedream v3.1 Text-to-Image
    'bytedance/seedream-v3.1': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' }
                ],
                default: '1:1',
                required: false
            }
        ],
        outputType: 'image'
    },

    // Seedance v1 Pro Image-to-Video
    'bytedance/seedance-v1-pro-i2v-480p': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video motion...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            }
        ],
        outputType: 'video'
    },

    // ========================================
    // MiniMax Hailuo Models
    // ========================================

    // Hailuo-02 Image-to-Video Standard
    'minimax/hailuo-02/i2v-standard': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video you want to generate...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: false
            }
        ],
        outputType: 'video'
    },

    // Hailuo-02 Text-to-Video
    'minimax/hailuo-02/t2v-standard': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the video you want to generate...'
            }
        ],
        outputType: 'video'
    },

    // ========================================
    // WaveSpeedAI Models
    // ========================================

    // Qwen Image Text-to-Image
    'wavespeed-ai/qwen-image/text-to-image': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' }
                ],
                default: '1:1',
                required: false
            }
        ],
        outputType: 'image'
    },

    // FLUX.2 Klein Edit with LoRA
    'wavespeed-ai/flux-2-klein-4b/edit-lora': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the edit you want...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            }
        ],
        outputType: 'image'
    },

    // ========================================
    // Flux Kontext Models
    // ========================================

    // Flux Kontext Max
    'flux-kontext/max': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the edit you want...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' }
                ],
                default: '1:1',
                required: false
            }
        ],
        outputType: 'image'
    },

    // Flux Kontext Pro
    'flux-kontext/pro': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the edit you want...'
            },
            {
                name: 'image',
                type: 'image',
                label: 'image',
                required: true
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' }
                ],
                default: '1:1',
                required: false
            }
        ],
        outputType: 'image'
    },

    // ========================================
    // Flux Dev/Pro Models
    // ========================================

    // Flux Dev
    'flux/dev': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '4:3', label: '4:3' },
                    { value: '3:4', label: '3:4' }
                ],
                default: '1:1',
                required: false
            },
            {
                name: 'num_inference_steps',
                type: 'slider',
                label: 'num_inference_steps',
                min: 10,
                max: 50,
                step: 1,
                default: 28,
                required: false
            },
            {
                name: 'seed',
                type: 'number',
                label: 'seed',
                placeholder: 'Random if empty',
                required: false
            }
        ],
        outputType: 'image'
    },

    // Flux Pro
    'flux/pro': {
        inputs: [
            {
                name: 'prompt',
                type: 'textarea',
                label: 'prompt',
                required: true,
                placeholder: 'Describe the image you want to generate...'
            },
            {
                name: 'aspect_ratio',
                type: 'select',
                label: 'aspect_ratio',
                options: [
                    { value: '1:1', label: '1:1' },
                    { value: '16:9', label: '16:9' },
                    { value: '9:16', label: '9:16' },
                    { value: '21:9', label: '21:9' }
                ],
                default: '1:1',
                required: false
            },
            {
                name: 'seed',
                type: 'number',
                label: 'seed',
                placeholder: 'Random if empty',
                required: false
            }
        ],
        outputType: 'image'
    }
}

/**
 * Extract model path from template URL
 * @param templateUrl Template URL, e.g. https://wavespeed.ai/models/openai/sora-2/image-to-video
 * @returns Model path, e.g. openai/sora-2/image-to-video
 */
export function extractModelPathFromUrl(templateUrl: string): string | null {
    try {
        const url = new URL(templateUrl)
        const pathname = url.pathname
        // Remove /models/ prefix
        const match = pathname.match(/\/models\/(.+)/)
        if (match) {
            return match[1]
        }
        return null
    } catch {
        return null
    }
}

/**
 * Get model configuration by template URL
 * @param templateUrl Template URL
 * @returns Model configuration or null
 */
export function getModelConfigByUrl(templateUrl: string): ModelConfig | null {
    const modelPath = extractModelPathFromUrl(templateUrl)
    if (!modelPath) return null

    // Exact match
    if (wavespeedModelConfigs[modelPath]) {
        return wavespeedModelConfigs[modelPath]
    }

    // Partial match (handle path variants)
    for (const [key, config] of Object.entries(wavespeedModelConfigs)) {
        if (modelPath.includes(key) || key.includes(modelPath)) {
            return config
        }
    }

    return null
}

/**
 * Convert model configuration to uiConfig JSON string
 */
export function modelConfigToJson(config: ModelConfig): string {
    return JSON.stringify(config, null, 2)
}
