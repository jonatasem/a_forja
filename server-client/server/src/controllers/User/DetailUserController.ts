import type { FastifyRequest, FastifyReply } from "fastify";
import { DetailUserService } from "../../services/User/DetailUserService.js";

export class DetailUserController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Extract authenticated user ID from the JWT payload attached by middleware
    const userId = request.user?.sub;

    if (!userId) {
      return reply.status(401).send({ error: "Utilizador não autenticado." });
    }

    try {
      const detailUserService = new DetailUserService();
      const user = await detailUserService.execute(userId);

      return reply.status(200).send(user);
    } catch (err) {
      return reply.status(400).send({
        error: err instanceof Error ? err.message : "Erro ao buscar dados do perfil.",
      });
    }
  }
}