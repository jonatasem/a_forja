import { prisma } from "../../prisma/index.js";
import bcrypt from "bcryptjs";
import { type CreateUserProps } from "../../controllers/User/CreateUserController.js";

export class CreateUserService {
  async execute({ name, phone, email, password }: CreateUserProps) {
    
    // Verifica se já existe um usuário com este telefone
    const phoneExists = await prisma.user.findFirst({
      where: { phone },
    });

    if (phoneExists) {
      throw new Error("Este número de telefone já está cadastrado.");
    }

    // Verifica se já existe um usuário com este e-mail
    const emailExists = await prisma.user.findFirst({
      where: { email },
    });

    if (emailExists) {
      throw new Error("Este e-mail já está cadastrado.");
    }

    // Criptografa a senha
    const passwordCrypted = await bcrypt.hash(password, 10);

    // O Prisma atribui 'CLIENT' automaticamente através do @default(CLIENT)
    const user = await prisma.user.create({
      data: {
        name,
        phone,
        email,
        password: passwordCrypted,
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return user;
  }
}