import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const setting = await prisma.systemSetting.findUnique({
            where: { key: "enable_invitation_code" }
        });

        // Default to true if not set, to ensure strictness by default
        const enableInvitationCode = setting?.value !== "false";

        return NextResponse.json({
            enableInvitationCode
        });
    } catch (error) {
        console.error("Error fetching public config:", error);
        return NextResponse.json({ enableInvitationCode: true }, { status: 500 });
    }
}
