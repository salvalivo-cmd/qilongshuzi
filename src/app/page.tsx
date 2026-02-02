import Link from "next/link";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { FeatureCard } from "@/components/FeatureCard";
import { InspirationGallery } from "@/components/InspirationGallery";
import {
  ShoppingBag,
  Clapperboard,
  Palette,
  Sparkles,
  Zap,
} from "lucide-react";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-brand-purple/30">

      {/* 🔴 NAVIGATION (Transparent Floating) */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-20 flex items-center">
        <div className="absolute inset-0 bg-background/80 backdrop-blur-md border-b border-white/5" />
        <div className="container mx-auto px-6 relative z-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-purple/20 to-brand-blue/20 border border-white/10 group-hover:border-brand-purple/50 transition-colors">
              <Sparkles className="w-5 h-5 text-brand-purple animate-pulse" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              灵慧智慧
            </span>
          </Link>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
              <Link href="/models" className="hover:text-brand-purple transition-colors">模型广场</Link>
              <Link href="/pricing" className="hover:text-brand-purple transition-colors">价格方案</Link>
              <Link href="/docs" className="hover:text-brand-purple transition-colors">教程中心</Link>
            </div>

            <div className="h-6 w-px bg-white/10 hidden md:block" />

            {session ? (
              <Link href="/dashboard">
                <Button className="glass-button rounded-full px-6">
                  进入控制台
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login">
                  <Button variant="ghost" className="text-white hover:bg-white/5 rounded-full">登录</Button>
                </Link>
                <Link href="/register">
                  <Button className="bg-brand-purple hover:bg-brand-purple/80 text-white rounded-full shadow-[0_0_20px_-5px_var(--chart-2)]">
                    免费注册
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="relative pt-32 pb-20">

        {/* HERO SECTION */}
        <section className="container mx-auto px-4 text-center mb-20 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm animate-fade-in-up">
            <Zap className="w-4 h-4 text-brand-green" />
            <span className="text-sm font-medium text-slate-300">
              新用户注册即送 <span className="text-brand-green font-bold">100 点</span> 算力
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
            <span className="block text-white mb-2 drop-shadow-2xl">灵感即现实</span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-purple via-brand-pink to-brand-blue animate-gradient-x">
              全能 AI 影音工坊
            </span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            从爆款带货短视频到二次元动漫，灵慧智慧为您提供一站式 AIGC 解决方案。
            <br className="hidden md:block" />
            释放创意潜能，让想象力一键落地。
          </p>
        </section>

        {/* BENTO GRID (The Centerpiece) */}
        <section className="container mx-auto px-4 max-w-6xl relative z-10 mb-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[300px]">

            {/* 1. 爆款带货 (Large, Top Left) */}
            <div className="md:col-span-7">
              <FeatureCard
                title="爆款带货"
                description="3秒吸睛，智能混剪。自动生成高转化率的带货口播与商品展示视频，电商人的提效神器。"
                icon={<ShoppingBag className="w-7 h-7 text-brand-green" />}
                href="/models?tag=ecommerce"
                colorVar="var(--brand-green)"
                glowClass="glow-green"
                className="h-full"
              />
            </div>

            {/* 2. 短剧制作 (Medium, Top Right) */}
            <div className="md:col-span-5">
              <FeatureCard
                title="短剧制作"
                description="AI 编剧润色，角色一致性控制。从剧本到分镜，全流程辅助短剧创作。"
                icon={<Clapperboard className="w-7 h-7 text-brand-purple" />}
                href="/models?tag=drama"
                colorVar="var(--brand-purple)"
                glowClass="glow-purple"
                className="h-full"
              />
            </div>

            {/* 3. 动漫制作 (Medium, Bottom Left) */}
            <div className="md:col-span-5">
              <FeatureCard
                title="动漫制作"
                description="二次元专属模型，精准画风控制。一键生成日漫、国漫风格插画与动图。"
                icon={<Palette className="w-7 h-7 text-brand-pink" />}
                href="/models?tag=anime"
                colorVar="var(--brand-pink)"
                glowClass="glow-pink"
                className="h-full"
              />
            </div>

            {/* 4. AIGC 创作 (Large, Bottom Right) */}
            <div className="md:col-span-7">
              <FeatureCard
                title="全能 AIGC 创作"
                description="图文生成、代码辅助、逻辑推理。接入全球顶尖大模型，满足你的一切想象。"
                icon={<Sparkles className="w-7 h-7 text-brand-blue" />}
                href="/models"
                colorVar="var(--brand-blue)"
                glowClass="glow-blue"
                className="h-full"
              />
            </div>

          </div>
        </section>

        {/* INSPIRATION GALLERY */}
        <InspirationGallery />

        {/* Ambient Background Effects */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-purple/10 blur-[150px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-brand-blue/10 blur-[150px]" />
          <div className="absolute top-[40%] left-[50%] -translate-x-1/2 w-[30%] h-[30%] rounded-full bg-brand-pink/5 blur-[120px]" />
        </div>

      </main>
    </div>
  );
}
