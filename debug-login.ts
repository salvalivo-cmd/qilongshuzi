import bcrypt from 'bcryptjs';
import { prisma } from './src/lib/prisma';

async function debugLogin() {
    try {
        // 查找用户
        const user = await prisma.user.findUnique({
            where: { phone: '18859969998' },
            select: {
                id: true,
                phone: true,
                password: true,
                role: true,
                status: true,
            }
        });

        if (!user) {
            console.log('❌ 未找到手机号为 18859969998 的用户');

            // 列出所有用户
            const allUsers = await prisma.user.findMany({
                select: { phone: true, role: true }
            });
            console.log('数据库中的用户:', allUsers);
            return;
        }

        console.log('✓ 找到用户:');
        console.log('  ID:', user.id);
        console.log('  手机号:', user.phone);
        console.log('  角色:', user.role);
        console.log('  状态:', user.status === 1 ? '正常' : '封禁');
        console.log('  密码hash前10位:', user.password.substring(0, 10) + '...');

        // 测试密码
        const testPassword = 'admin123';
        const isValid = await bcrypt.compare(testPassword, user.password);
        console.log('\n密码验证测试:');
        console.log('  测试密码:', testPassword);
        console.log('  验证结果:', isValid ? '✓ 正确' : '✗ 错误');

        if (!isValid) {
            // 重新设置密码
            console.log('\n重新设置密码...');
            const newHash = await bcrypt.hash('admin123', 10);
            await prisma.user.update({
                where: { id: user.id },
                data: { password: newHash }
            });
            console.log('✓ 密码已重置为 admin123');
        }

    } catch (error) {
        console.error('错误:', error);
    } finally {
        await prisma.$disconnect();
    }
}

debugLogin();
