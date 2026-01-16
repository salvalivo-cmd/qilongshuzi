import { PrismaClient } from '@prisma/client';

const prismaClientSingleton = () => {
  // 使用 Prisma Accelerate URL (生产环境) 或普通连接
  const accelerateUrl = process.env.PRISMA_DATABASE_URL;

  if (accelerateUrl) {
    // 使用 Prisma Accelerate
    return new PrismaClient({
      accelerateUrl,
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  } else {
    // 本地开发环境（无 Accelerate）
    return new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export { prisma };

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma;
