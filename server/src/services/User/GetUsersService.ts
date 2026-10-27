import { prisma } from '../../prisma/index.js';
import { isManagement } from '../../config/roles.js';

interface GetUsersProps {
    userRole: string;
}

export class GetUsersService {
  async execute({ userRole }: GetUsersProps) {

    if (!isManagement(userRole)) {
      throw new Error("Apenas barbeiros ou gestores têm permissão para criar serviços.");
    }
    
    const users = await prisma.user.findMany({
      where: {
        role: 'CLIENT',
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatar: true,
        status: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return users;
  }
}