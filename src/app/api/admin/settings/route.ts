import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/helpers";

export const dynamic = 'force-dynamic';

// GET: 获取系统设置
export async function GET() {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await prisma.systemSetting.findMany({
        where: {
            key: {
                in: ["registration_bonus", "enable_invitation_code"]
            }
        }
    });

    // Convert to easy object
    const config = {
        registration_bonus: "0",
        enable_invitation_code: "true", // Default true
    };

    settings.forEach(s => {
        // @ts-ignore
        config[s.key] = s.value;
    });

    return NextResponse.json(config);
}

// POST: 更新系统设置
export async function POST(request: NextRequest) {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { registration_bonus, enable_invitation_code } = body;

        // Upsert Bonus
        if (registration_bonus !== undefined) {
            await prisma.systemSetting.upsert({
                where: { key: "registration_bonus" },
                update: { value: String(registration_bonus) },
                create: { key: "registration_bonus", value: String(registration_bonus), label: "注册赠送点数" }
            });
        }

        // Upsert Toggle
        if (enable_invitation_code !== undefined) {
            await prisma.systemSetting.upsert({
                where: { key: "enable_invitation_code" },
                update: { value: String(enable_invitation_code) },
                create: { key: "enable_invitation_code", value: String(enable_invitation_code), label: "开启邀请码注册" }
            });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Update settings error:", error);
        return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
    }
}
