import type { FastifyRequest, FastifyReply } from "fastify";
import { GetUsersService } from "../../services/User/GetUsersService.js";
import { isManagement } from "../../config/roles.js";

export class GetUsersController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Extract role from the authenticated token payload
    const userRole = request.user?.role;

    if (!userRole) {
      return reply
        .status(401)
        .send({ error: "Sessão inválida ou usuário não autenticado." });
    }

    // Ensure only authorized management roles can list client users
    if (!isManagement(userRole)) {
      return reply.status(403).send({
        error: "Acesso negado. Apenas barbeiros têm permissão para listar clientes.",
      });
    }

    try {
      const getUsersService = new GetUsersService();
      const users = await getUsersService.execute();

      return reply.status(200).send(users);
    } catch (error) {
      if (error instanceof Error) {
        return reply.status(400).send({ error: error.message });
      }

      return reply.status(500).send({ error: "Erro interno no servidor." });
    }
  }
}