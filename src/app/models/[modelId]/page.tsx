"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Sparkles,
    Brain,
    MessageSquare,
    Image as ImageIcon,
    Code2,
    Video,
    Music,
    Zap,
    Play,
    RotateCcw,
    Loader2,
    CheckCircle,
    Copy,
    Download,
    Clock,
    ArrowLeft,
    Info,
    Wand2,
    Upload,
    Bot,
} from "lucide-react";
import { toast } from "sonner";
import { WaveSpeedGenerator } from "@/components/WaveSpeedGenerator";

interface AIModel {
    id: string;
    name: string;
    provider: string;
    pricePerCall: number;
    description: string | null;
    icon: string | null;
    color: string | null;
    features: string | null;
    isActive: boolean;
    wavespeedModel: string | null;
    templateUrl: string | null;
    uiConfig: string | null;
}

interface UIParam {
    name: string;
    label: string;
    options: string[];
}

interface UIConfig {
    inputType?: "text" | "image" | "both";
    params?: UIParam[];
}

// 图标映射
const iconMap: Record<string, React.ElementType> = {
    Brain: Brain,
    MessageSquare: MessageSquare,
    ImageIcon: ImageIcon,
    Code2: Code2,
    Video: Video,
    Music: Music,
    Bot: Bot,
    Sparkles: Sparkles,
};

// 默认颜色
const defaultColor = "from-purple-500 to-blue-500";

export default function ModelPlayground({
    params,
}: {
    params: Promise<{ modelId: string }>;
}) {
    const router = useRouter();
    const { data: session } = useSession();
    const [modelId, setModelId] = useState<string | null>(null);
    const [model, setModel] = useState<AIModel | null>(null);
    const [loading, setLoading] = useState(true);
    const [prompt, setPrompt] = useState("");
    const [calling, setCalling] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [status, setStatus] = useState<"idle" | "running" | "success" | "error">("idle");
    const [paramValues, setParamValues] = useState<Record<string, string>>({});
    const [activeTab, setActiveTab] = useState("playground");

    useEffect(() => {
        params.then((p) => setModelId(p.modelId));
    }, [params]);

    // 从数据库获取模型信息
    useEffect(() => {
        if (!modelId) return;

        const fetchModel = async () => {
            try {
                const res = await fetch(`/api/models/${modelId}`);
                if (res.ok) {
                    const data = await res.json();
                    setModel(data.model);
                } else {
                    setModel(null);
                }
            } catch {
                setModel(null);
            } finally {
                setLoading(false);
            }
        };

        fetchModel();
    }, [modelId]);

    const handleRun = async () => {
        if (!session) {
            toast.error("请先登录");
            router.push("/login");
            return;
        }

        if (!prompt.trim()) {
            toast.error("请输入提示词");
            return;
        }

        setCalling(true);
        setStatus("running");
        setResult(null);

        try {
            const res = await fetch("/api/models/call", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    modelId,
                    prompt,
                    params: paramValues,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                setResult(data.result);
                setStatus("success");
                toast.success(`调用成功，消耗 ${data.cost} 点`);
            } else {
                setStatus("error");
                toast.error(data.error || "调用失败");
            }
        } catch {
            setStatus("error");
            toast.error("网络错误，请重试");
        } finally {
            setCalling(false);
        }
    };

    const handleReset = () => {
        setPrompt("");
        setResult(null);
        setStatus("idle");
    };

    const handleCopy = () => {
        if (result) {
            navigator.clipboard.writeText(result);
            toast.success("已复制到剪贴板");
        }
    };

    // 解析特性列表
    const getFeatures = (): string[] => {
        if (!model?.features) return [];
        try {
            return JSON.parse(model.features);
        } catch {
            return [];
        }
    };

    // 解析 UI 配置
    const getUIConfig = (): UIConfig => {
        if (!model?.uiConfig) return { inputType: "text", params: [] };
        try {
            return JSON.parse(model.uiConfig);
        } catch {
            return { inputType: "text", params: [] };
        }
    };

    // 获取图标组件
    const getIcon = (): React.ElementType => {
        if (model?.icon && iconMap[model.icon]) {
            return iconMap[model.icon];
        }
        return Bot;
    };

    // 获取颜色
    const getColor = (): string => {
        return model?.color || defaultColor;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
            </div>
        );
    }

    if (!model) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
                <Card className="bg-slate-900/50 border-slate-800 p-8 text-center">
                    <p className="text-slate-400 mb-4">模型不存在或已停用</p>
                    <Link href="/models">
                        <Button variant="outline" className="border-slate-700">
                            返回模型列表
                        </Button>
                    </Link>
                </Card>
            </div>
        );
    }

    const ModelIcon = getIcon();
    const features = getFeatures();
    const color = getColor();

    return (
        <div className="min-h-screen bg-slate-950">
            {/* 导航栏 */}
            <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/models" className="text-slate-400 hover:text-white">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center`}>
                                <ModelIcon className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-semibold text-white">{model.name}</h1>
                                <p className="text-xs text-slate-500">{model.provider}</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Badge variant="outline" className="border-purple-500/50 text-purple-400">
                            <Zap className="w-3 h-3 mr-1" />
                            {model.pricePerCall} 点/次
                        </Badge>
                        {session ? (
                            <Link href="/dashboard">
                                <Button variant="ghost" size="sm" className="text-slate-300">
                                    个人中心
                                </Button>
                            </Link>
                        ) : (
                            <Link href="/login">
                                <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                                    登录
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            {/* Tabs */}
            <div className="border-b border-slate-800">
                <div className="container mx-auto px-4">
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList className="bg-transparent border-b-0 h-12">
                            <TabsTrigger
                                value="playground"
                                className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-purple-500 rounded-none"
                            >
                                Playground
                            </TabsTrigger>
                            <TabsTrigger
                                value="api"
                                className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-purple-500 rounded-none"
                            >
                                API
                            </TabsTrigger>
                            <TabsTrigger
                                value="about"
                                className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-purple-500 rounded-none"
                            >
                                关于
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </div>

            {/* 主内容 */}
            <div className="container mx-auto px-4 py-6">
                {activeTab === "playground" && (
                    <>
                        {/* WaveSpeed 模型使用专用生成器 */}
                        {model.provider === "wavespeed" && model.uiConfig ? (
                            <WaveSpeedGenerator
                                modelId={model.id}
                                modelName={model.name}
                                uiConfig={model.uiConfig}
                                pricePerCall={model.pricePerCall}
                            />
                        ) : (
                            /* 原有的通用生成界面 */
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* 左栏：输入区 */}
                                <div className="space-y-6">
                                    {/* 提示词输入 */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-slate-300">提示词 *</Label>
                                            <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300 h-7">
                                                <Wand2 className="w-3 h-3 mr-1" />
                                                优化提示词
                                            </Button>
                                        </div>
                                        <Textarea
                                            value={prompt}
                                            onChange={(e) => setPrompt(e.target.value)}
                                            placeholder="描述您想要的内容..."
                                            className="min-h-[160px] bg-slate-900/50 border-slate-700 text-white resize-none"
                                        />
                                    </div>

                                    {/* 图片上传（根据 uiConfig 决定是否显示） */}
                                    {(getUIConfig().inputType === "image" || getUIConfig().inputType === "both") && (
                                        <div className="space-y-2">
                                            <Label className="text-slate-300 flex items-center gap-2">
                                                <ImageIcon className="w-4 h-4" />
                                                参考图片 {getUIConfig().inputType === "image" ? "*" : "(可选)"}
                                            </Label>
                                            <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-purple-500/50 transition-colors cursor-pointer">
                                                <Upload className="w-8 h-8 mx-auto mb-2 text-slate-500" />
                                                <p className="text-sm text-slate-400">拖拽上传或点击选择图片</p>
                                                <p className="text-xs text-slate-500 mt-1">支持 PNG, JPEG</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* 动态参数（根据 uiConfig 渲染） */}
                                    {getUIConfig().params && getUIConfig().params!.length > 0 && (
                                        <div className="space-y-4">
                                            {getUIConfig().params!.map((param) => (
                                                <div key={param.name} className="space-y-2">
                                                    <Label className="text-slate-300">{param.label || param.name}</Label>
                                                    <Select
                                                        value={paramValues[param.name] || param.options[0]}
                                                        onValueChange={(v) => setParamValues({ ...paramValues, [param.name]: v })}
                                                    >
                                                        <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent className="bg-slate-900 border-slate-700">
                                                            {param.options.map((opt) => (
                                                                <SelectItem key={opt} value={opt} className="text-white hover:bg-slate-800">
                                                                    {opt}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* 操作按钮 */}
                                    <div className="flex gap-3">
                                        <Button
                                            variant="outline"
                                            onClick={handleReset}
                                            disabled={calling}
                                            className="border-slate-700 text-slate-300"
                                        >
                                            <RotateCcw className="w-4 h-4 mr-2" />
                                            重置
                                        </Button>
                                        <Button
                                            onClick={handleRun}
                                            disabled={calling || !prompt.trim()}
                                            className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                                        >
                                            {calling ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    处理中...
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="w-4 h-4 mr-2" />
                                                    运行 ¥{model.pricePerCall} 点
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>

                                {/* 右栏：输出区 */}
                                <div className="space-y-4">
                                    {/* 状态指示 */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${status === "idle" ? "bg-slate-500" :
                                                status === "running" ? "bg-yellow-500 animate-pulse" :
                                                    status === "success" ? "bg-green-500" : "bg-red-500"
                                                }`} />
                                            <span className="text-sm text-slate-400">
                                                {status === "idle" ? "就绪" :
                                                    status === "running" ? "处理中" :
                                                        status === "success" ? "完成" : "错误"}
                                            </span>
                                        </div>
                                        {result && (
                                            <div className="flex gap-2">
                                                <Button variant="ghost" size="sm" onClick={handleCopy} className="text-slate-400 hover:text-white">
                                                    <Copy className="w-4 h-4" />
                                                </Button>
                                                <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                                                    <Download className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>

                                    {/* 结果展示区 */}
                                    <Card className="bg-slate-900/50 border-slate-800 min-h-[300px]">
                                        <CardContent className="p-6">
                                            {status === "idle" && !result && (
                                                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                                                    <ModelIcon className="w-12 h-12 text-slate-600 mb-4" />
                                                    <p className="text-slate-500">输入提示词并点击运行</p>
                                                    <p className="text-sm text-slate-600 mt-1">结果将在此处显示</p>
                                                </div>
                                            )}

                                            {status === "running" && (
                                                <div className="h-full flex flex-col items-center justify-center py-16">
                                                    <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
                                                    <p className="text-slate-400">正在生成...</p>
                                                </div>
                                            )}

                                            {result && (
                                                <div className="prose prose-invert max-w-none">
                                                    <pre className="whitespace-pre-wrap text-sm text-slate-300 bg-slate-800/50 p-4 rounded-lg">
                                                        {result}
                                                    </pre>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>

                                    {/* 计费提示 */}
                                    <Card className="bg-blue-500/10 border-blue-500/30">
                                        <CardContent className="p-4">
                                            <div className="flex items-start gap-3">
                                                <Info className="w-5 h-5 text-blue-400 mt-0.5" />
                                                <div className="text-sm">
                                                    <p className="text-blue-400">
                                                        本次请求将消耗 <span className="font-semibold">{model.pricePerCall} 点</span>
                                                    </p>
                                                    <p className="text-blue-400/70 mt-1">
                                                        充值 ¥10 可运行约 {Math.floor(100 / model.pricePerCall)} 次
                                                    </p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {activeTab === "api" && (
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardContent className="p-6">
                            <h3 className="text-lg font-semibold text-white mb-4">API 调用示例</h3>
                            <pre className="bg-slate-800 p-4 rounded-lg overflow-x-auto text-sm">
                                <code className="text-green-400">{`curl -X POST https://api.lingxi.ai/v1/models/${modelId}/run \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Your prompt here"
  }'`}</code>
                            </pre>
                        </CardContent>
                    </Card>
                )}

                {activeTab === "about" && (
                    <div className="max-w-3xl space-y-6">
                        <Card className="bg-slate-900/50 border-slate-800">
                            <CardContent className="p-6">
                                <h3 className="text-lg font-semibold text-white mb-4">{model.name}</h3>
                                <p className="text-slate-400 mb-4">{model.description || "暂无描述"}</p>
                                {features.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                        {features.map((feature) => (
                                            <Badge key={feature} variant="outline" className="border-slate-700 text-slate-300">
                                                <CheckCircle className="w-3 h-3 mr-1 text-green-400" />
                                                {feature}
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="bg-slate-900/50 border-slate-800">
                            <CardContent className="p-6">
                                <h3 className="text-lg font-semibold text-white mb-4">定价</h3>
                                <div className="flex items-center gap-4">
                                    <div className="text-3xl font-bold text-purple-400">{model.pricePerCall} 点</div>
                                    <div className="text-slate-400">/ 次调用</div>
                                </div>
                                <p className="text-sm text-slate-500 mt-2">
                                    <Clock className="w-4 h-4 inline mr-1" />
                                    按次计费，无最低消费
                                </p>
                            </CardContent>
                        </Card>

                        {model.wavespeedModel && (
                            <Card className="bg-slate-900/50 border-slate-800">
                                <CardContent className="p-6">
                                    <h3 className="text-lg font-semibold text-white mb-4">技术信息</h3>
                                    <p className="text-slate-400">
                                        WaveSpeed 模型: <code className="bg-slate-800 px-2 py-1 rounded text-cyan-400">{model.wavespeedModel}</code>
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
