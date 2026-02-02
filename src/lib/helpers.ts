import bcrypt from "bcryptjs";

// 密码加密
export async function hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
}

// 密码验证
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
}

// 生成6位随机验证码
export function generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// 验证手机号格式
export function isValidPhone(phone: string): boolean {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
}

// 格式化日期
export function formatDate(date: Date): string {
    return date.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}

// 格式化金额
export function formatAmount(amount: number): string {
    return new Intl.NumberFormat("zh-CN", {
        style: "currency",
        currency: "CNY",
    }).format(amount);
}

// 格式化点数
export function formatPoints(points: number): string {
    return points.toLocaleString("zh-CN") + " 点";
}

import { auth } from "@/lib/auth";

// 验证管理员权限
export async function verifyAdmin(): Promise<boolean> {
    const session = await auth();
    // @ts-ignore
    return session?.user?.role === "admin";
}
