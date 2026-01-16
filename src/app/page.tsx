import Link from "next/link";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Zap,
  Shield,
  Layers,
  ArrowRight,
  Bot,
  Brain,
  Cpu,
  Image as ImageIcon,
  MessageSquare,
  Code2,
  ChevronRight
} from "lucide-react";

// AI 模型展示
const aiModels = [
  { name: "GPT-4o", icon: Brain, desc: "最强大的语言模型", color: "from-green-500 to-emerald-500" },
  { name: "Claude 3", icon: MessageSquare, desc: "出色的理解能力", color: "from-orange-500 to-amber-500" },
  { name: "DALL·E 3", icon: ImageIcon, desc: "创意图像生成", color: "from-pink-500 to-rose-500" },
  { name: "Code Llama", icon: Code2, desc: "代码智能助手", color: "from-blue-500 to-indigo-500" },
];

// 平台优势
const features = [
  {
    icon: Zap,
    title: "极速响应",
    desc: "毫秒级 API 调用响应",
    color: "text-yellow-400",
  },
  {
    icon: Shield,
    title: "安全可靠",
    desc: "企业级数据安全保障",
    color: "text-green-400",
  },
  {
    icon: Layers,
    title: "灵活计费",
    desc: "按量付费或包月任选",
    color: "text-blue-400",
  },
];

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* 导航栏 */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              灵犀智汇
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {session ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" className="text-slate-300 hover:text-white">
                    个人中心
                  </Button>
                </Link>
                <Link href="/models">
                  <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                    开始使用
                  </Button>
                </Link>
                <form action="/api/auth/signout" method="POST">
                  <Button type="submit" variant="ghost" className="text-slate-400 hover:text-red-400">
                    退出
                  </Button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" className="text-slate-300 hover:text-white">
                    登录
                  </Button>
                </Link>
                <Link href="/register">
                  <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                    免费注册
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero 区域 */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* 背景装饰 */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto text-center relative z-10">
          <Badge className="mb-6 bg-purple-500/20 text-purple-300 border-purple-500/30 hover:bg-purple-500/30">
            <Bot className="w-3 h-3 mr-1" />
            AI 大模型一站式平台
          </Badge>

          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-white via-purple-200 to-white bg-clip-text text-transparent">
              让 AI 触手可及
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              灵犀一点 · 智汇无限
            </span>
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
            整合全球顶尖大模型，提供统一 API 调用接口。
            <br />
            按需付费，开箱即用，让 AI 创新更加简单。
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={session ? "/models" : "/register"}>
              <Button size="lg" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-lg px-8 py-6">
                {session ? "开始调用" : "免费体验"}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800 text-lg px-8 py-6">
                查看套餐
              </Button>
            </Link>
          </div>

          {/* 注册奖励提示 */}
          <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-sm text-slate-300">新用户注册即送 <span className="text-purple-400 font-semibold">100 点</span> 体验额度</span>
          </div>
        </div>
      </section>

      {/* AI 模型展示 */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                支持主流大模型
              </span>
            </h2>
            <p className="text-slate-400">一个 API，调用全球顶尖 AI 模型</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {aiModels.map((model) => (
              <Card key={model.name} className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-all hover:scale-105 cursor-pointer group">
                <CardContent className="p-6 text-center">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${model.color} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                    <model.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-white mb-1">{model.name}</h3>
                  <p className="text-sm text-slate-400">{model.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/models" className="inline-flex items-center text-purple-400 hover:text-purple-300">
              查看全部模型
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* 平台优势 */}
      <section className="py-20 px-4 bg-slate-900/50">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                为什么选择灵犀智汇
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="bg-slate-900/80 border-slate-800">
                <CardHeader>
                  <feature.icon className={`w-10 h-10 ${feature.color} mb-2`} />
                  <CardTitle className="text-white">{feature.title}</CardTitle>
                  <CardDescription className="text-slate-400">{feature.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <Card className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border-purple-500/20 overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10" />
            <CardContent className="p-12 text-center relative z-10">
              <Cpu className="w-16 h-16 mx-auto mb-6 text-purple-400" />
              <h2 className="text-3xl font-bold text-white mb-4">
                准备好开启 AI 之旅了吗？
              </h2>
              <p className="text-slate-300 mb-8 max-w-lg mx-auto">
                立即注册，获取免费体验额度，探索 AI 的无限可能
              </p>
              <Link href={session ? "/models" : "/register"}>
                <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 text-lg px-8 py-6">
                  {session ? "立即开始" : "免费注册"}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-slate-800">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between text-sm text-slate-500">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <Sparkles className="w-4 h-4" />
            <span>灵犀智汇 © 2024</span>
          </div>
          <div className="flex gap-6">
            <Link href="/about" className="hover:text-slate-300">关于我们</Link>
            <Link href="/terms" className="hover:text-slate-300">服务条款</Link>
            <Link href="/privacy" className="hover:text-slate-300">隐私政策</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
