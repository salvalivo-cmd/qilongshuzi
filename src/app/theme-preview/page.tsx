import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function ThemePreviewPage() {
    return (
        <div className="min-h-screen w-full p-10 space-y-10 bg-background text-foreground flex flex-col items-center">

            <div className="text-center space-y-4">
                <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-purple via-brand-pink to-brand-blue">
                    奇龙 · 创世工坊 Theme Preview
                </h1>
                <p className="text-muted-foreground text-xl">Neon Dreams v3.0</p>
            </div>

            {/* CORE PALETTE GRID */}
            <div className="grid grid-cols-4 gap-6 w-full max-w-4xl">
                <Card className="glass-panel border-brand-green/30 glow-green">
                    <CardHeader>
                        <CardTitle className="text-brand-green">爆款带货</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-20 w-full bg-brand-green/20 rounded-md flex items-center justify-center text-brand-green font-mono">
                            --brand-green
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-panel border-brand-purple/30 glow-purple">
                    <CardHeader>
                        <CardTitle className="text-brand-purple">短剧制作</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-20 w-full bg-brand-purple/20 rounded-md flex items-center justify-center text-brand-purple font-mono">
                            --brand-purple
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-panel border-brand-pink/30 glow-pink">
                    <CardHeader>
                        <CardTitle className="text-brand-pink">动漫制作</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-20 w-full bg-brand-pink/20 rounded-md flex items-center justify-center text-brand-pink font-mono">
                            --brand-pink
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-panel border-brand-blue/30 glow-blue">
                    <CardHeader>
                        <CardTitle className="text-brand-blue">AIGC 创作</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-20 w-full bg-brand-blue/20 rounded-md flex items-center justify-center text-brand-blue font-mono">
                            --brand-blue
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* UI COMPONENTS TEST */}
            <div className="w-full max-w-4xl space-y-6">
                <h2 className="text-2xl font-semibold">UI Components</h2>
                <div className="flex flex-wrap gap-4">
                    <Button variant="default" className="bg-brand-purple hover:bg-brand-purple/90">Primary Action</Button>
                    <Button variant="secondary" className="glass-button">Glass Secondary</Button>
                    <Button variant="outline" className="border-brand-green text-brand-green hover:bg-brand-green/10">Outline Green</Button>
                    <Button variant="ghost" className="text-brand-pink hover:text-brand-pink/80">Ghost Pink</Button>
                    <Button variant="destructive">Destructive</Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg border border-border bg-card">
                        <span className="text-sm font-medium text-muted-foreground">Normal Card Surface</span>
                    </div>
                    <div className="p-4 rounded-lg glass-panel">
                        <span className="text-sm font-medium text-foreground">Glass Panel Surface</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
