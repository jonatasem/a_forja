import { prisma } from "../../prisma/index.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

interface LoginServiceProps {
  phone: string;
  password: string;
}

export class LoginUserService {
  async execute({ phone, password }: LoginServiceProps) {
    // Find user by phone number in the database
    const user = await prisma.user.findUnique({
      where: {
        phone,
      },
    });

    if (!user) {
      throw new Error("Telefone não encontrado.");
    }

    // Compare submitted password against the stored bcrypt hash
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      throw new Error("Senha incorreta.");
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("Chave secreta do JWT não foi definida.");
    }

    // Generate a signed JWT token with user claims and expiration
    const token = jwt.sign(
      {
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
      secret,
      {
        subject: user.id,
        expiresIn: "8h",
      }
    );

    return {
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }
}