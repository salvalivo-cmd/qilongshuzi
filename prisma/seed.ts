import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import "dotenv/config";

// 使用环境变量中的数据库路径
const dbUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";
console.log("📂 使用数据库:", dbUrl);

// 创建数据库适配器
const adapter = new PrismaBetterSqlite3({ url: dbUrl });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("🌱 开始初始化数据库种子数据...");

    // 初始化模型分组
    const groups = [
        {
            id: "text-gen",
            name: "文本生成",
            slug: "text",
            icon: "MessageSquare",
            color: "from-blue-500 to-cyan-500",
            description: "智能对话、文章创作、内容生成",
            sortOrder: 1,
        },
        {
            id: "image-gen",
            name: "图像生成",
            slug: "image",
            icon: "Image",
            color: "from-pink-500 to-rose-500",
            description: "AI 绘画、图像创作、视觉设计",
            sortOrder: 2,
        },
        {
            id: "video-gen",
            name: "视频生成",
            slug: "video",
            icon: "Video",
            color: "from-purple-500 to-violet-500",
            description: "文生视频、图生视频、视频编辑",
            sortOrder: 3,
        },
        {
            id: "code-assist",
            name: "代码助手",
            slug: "code",
            icon: "Code2",
            color: "from-green-500 to-emerald-500",
            description: "代码生成、调试、优化",
            sortOrder: 4,
        },
        {
            id: "audio-gen",
            name: "音频生成",
            slug: "audio",
            icon: "Music",
            color: "from-orange-500 to-amber-500",
            description: "音乐创作、语音合成",
            sortOrder: 5,
        },
    ];

    for (const group of groups) {
        await prisma.modelGroup.upsert({
            where: { id: group.id },
            update: group,
            create: group,
        });
        console.log(`  ✓ 分组 ${group.name} 已创建/更新`);
    }

    // 初始化 AI 模型定价数据
    const models = [
        {
            id: "gpt-4o",
            name: "GPT-4o",
            provider: "OpenAI",
            endpoint: "https://api.openai.com/v1/chat/completions",
            pricePerCall: 5,
            description: "OpenAI 最强大的多模态模型，支持文本、图像理解",
            icon: "Brain",
            color: "from-green-500 to-emerald-500",
            features: JSON.stringify(["多模态理解", "128K 上下文", "高级推理"]),
            isHot: true,
            groupId: "text-gen",
            sortOrder: 1,
        },
        {
            id: "claude-3",
            name: "Claude 3 Opus",
            provider: "Anthropic",
            endpoint: "https://api.anthropic.com/v1/messages",
            pricePerCall: 4,
            description: "出色的理解和推理能力，擅长复杂分析任务",
            icon: "MessageSquare",
            color: "from-orange-500 to-amber-500",
            features: JSON.stringify(["深度分析", "200K 上下文", "长文写作"]),
            isHot: true,
            groupId: "text-gen",
            sortOrder: 2,
        },
        {
            id: "dalle-3",
            name: "DALL·E 3",
            provider: "OpenAI",
            endpoint: "https://api.openai.com/v1/images/generations",
            pricePerCall: 8,
            description: "根据文字描述生成高质量创意图像",
            icon: "Image",
            color: "from-pink-500 to-rose-500",
            features: JSON.stringify(["文生图", "高分辨率", "艺术风格"]),
            isHot: false,
            groupId: "image-gen",
            sortOrder: 1,
        },
        {
            id: "midjourney",
            name: "Midjourney V6",
            provider: "Midjourney",
            endpoint: null,
            pricePerCall: 10,
            description: "顶级 AI 艺术创作，惊艳视觉效果",
            icon: "Palette",
            color: "from-indigo-500 to-purple-500",
            features: JSON.stringify(["艺术创作", "风格多样", "高质量"]),
            isHot: true,
            groupId: "image-gen",
            sortOrder: 2,
        },
        {
            id: "sora",
            name: "Sora",
            provider: "OpenAI",
            endpoint: "https://api.openai.com/v1/video/generations",
            pricePerCall: 15,
            description: "文本/图片生成视频，电影级画质",
            icon: "Video",
            color: "from-purple-500 to-violet-500",
            features: JSON.stringify(["文生视频", "图生视频", "电影级"]),
            isHot: true,
            groupId: "video-gen",
            sortOrder: 1,
        },
        {
            id: "code-llama",
            name: "Code Llama",
            provider: "Meta",
            endpoint: null,
            pricePerCall: 3,
            description: "专业代码生成与调试助手",
            icon: "Code2",
            color: "from-blue-500 to-indigo-500",
            features: JSON.stringify(["代码补全", "Bug 修复", "代码解释"]),
            isHot: false,
            groupId: "code-assist",
            sortOrder: 1,
        },
        {
            id: "musicgen",
            name: "MusicGen",
            provider: "Meta",
            endpoint: null,
            pricePerCall: 6,
            description: "根据文字描述生成音乐",
            icon: "Music",
            color: "from-cyan-500 to-teal-500",
            features: JSON.stringify(["文生音乐", "多风格", "可控时长"]),
            isHot: false,
            groupId: "audio-gen",
            sortOrder: 1,
        },
    ];

    for (const model of models) {
        await prisma.aIModel.upsert({
            where: { id: model.id },
            update: model,
            create: model,
        });
        console.log(`  ✓ 模型 ${model.name} 已创建/更新`);
    }

    // 创建管理员账号（如果不存在）
    const adminExists = await prisma.user.findFirst({
        where: { role: "admin" },
    });

    if (!adminExists) {
        const hashedPassword = await bcrypt.hash("admin123", 10);

        await prisma.user.create({
            data: {
                phone: "admin",
                username: "管理员",
                password: hashedPassword,
                role: "admin",
                balance: 9999,
                permanentBalance: 9999,
                memberBalance: 0,
            },
        });
        console.log("  ✓ 管理员账号已创建 (账号: admin, 密码: admin123)");
    } else {
        console.log("  ℹ 管理员账号已存在");
    }

    console.log("✅ 数据库种子数据初始化完成！");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
