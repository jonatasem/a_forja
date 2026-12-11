import { prisma } from "../../prisma/index.js";
import bcrypt from "bcryptjs";
import { type CreateUserProps } from "../../controllers/User/CreateUserController.js";

export class CreateUserService {
  async execute({ name, phone, email, password }: CreateUserProps) {
    // Check if a user with this phone number already exists
    const phoneExists = await prisma.user.findFirst({
      where: { phone },
    });

    if (phoneExists) {
      throw new Error("Este número de telefone já está cadastrado.");
    }

    // Check if a user with this email already exists
    const emailExists = await prisma.user.findFirst({
      where: { email },
    });

    if (emailExists) {
      throw new Error("Este e-mail já está cadastrado.");
    }

    // Hash the password
    const passwordCrypted = await bcrypt.hash(password, 10);

    // Prisma assigns 'CLIENT' automatically via @default(CLIENT)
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