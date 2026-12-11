import { prisma } from "../../prisma/index.js";

interface CheckNumberPhoneProps {
  phone: string;
}

export class CheckNumberPhoneService {
  async execute({ phone }: CheckNumberPhoneProps) {
    // Look up user by phone number and return only name and status
    const check = await prisma.user.findUnique({
      where: { phone },
      select: {
        name: true,
        status: true,
      },
    });

    if (!check) {
      throw new Error("Telefone não encontrado.");
    }

    // Ensure the user account is active before proceeding with login
    if (!check.status) {
      throw new Error("Este cadastro está inativo. Contate o administrador.");
    }

    return check;
  }
}