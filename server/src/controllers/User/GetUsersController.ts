import type { FastifyRequest, FastifyReply } from 'fastify';
import { GetUsersService } from '../../services/User/GetUsersService.js';

export class GetUsersController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    const userRole = request.user?.role;

    if (!userRole) {
      return reply
        .status(401)
        .send({ error: "Sessão inválida ou usuário não autenticado." });
    }

    try {
      const getUsersService = new GetUsersService();
      const users = await getUsersService.execute({
        userRole
      });

      return reply.status(200).send(users);
    } catch (error) {
      if (error instanceof Error) {
        return reply.status(400).send({ error: error.message });
      }

      return reply.status(500).send({ error: 'Erro interno no servidor.' });
    }
  }
}