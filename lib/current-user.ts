import { auth, currentUser } from '@clerk/nextjs/server';
import prisma from './prisma';

export const getCurrentUser = async () => {
    const { userId } = await auth();
    if (!userId) return null;

    const user = await currentUser();
    if (!user) return null;

    const dbUser = await prisma.user.upsert({
        where: { id: userId },
        update: {
            email: user.emailAddresses[0].emailAddress,
            firstName: user.firstName,
            lastName: user.lastName,
            imageUrl: user.imageUrl,
        },
        create: {
            id: userId,
            email: user.emailAddresses[0].emailAddress,
            firstName: user.firstName,
            lastName: user.lastName,
            imageUrl: user.imageUrl,
        }
    });

    return dbUser;
};
