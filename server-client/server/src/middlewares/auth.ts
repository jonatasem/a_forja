import type { FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";

// Typing for the payload stored inside the JWT
interface TokenPayload {
  sub: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  iat: number;
  exp: number;
}

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Retrieve the authorization header sent by the client
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    return reply.status(401).send({
      error: "Não autorizado.",
      message: "Token de acesso não fornecido.",
    });
  }

  // Extract the token by removing the "Bearer " prefix
  const [, token] = authHeader.split(" ");

  if (!token) {
    return reply.status(401).send({
      error: "Não autorizado.",
      message: "Token malformado ou ausente.",
    });
  }

  const secretExists = process.env.JWT_SECRET;

  if (!secretExists) {
    return reply.status(500).send({
      error: "Erro interno no servidor.",
      message: "A variável de ambiente JWT_SECRET não está definida.",
    });
  }

  const secret = secretExists;

  try {
    // Verify that the token is authentic and has not expired
    const decoded = jwt.verify(token, secret) as TokenPayload;

    // Attach the decoded data to 'request.user'
    request.user = {
      sub: decoded.sub,
      name: decoded.name,
      email: decoded.email,
      phone: decoded.phone,
      role: decoded.role,
    };
  } catch (error) {
    return reply.status(401).send({
      error: "Não autorizado.",
      message: "Token inválido ou expirado.",
    });
  }
}