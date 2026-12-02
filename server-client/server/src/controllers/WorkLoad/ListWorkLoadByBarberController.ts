import type { FastifyRequest, FastifyReply } from "fastify";
import { ListWorkLoadByBarberService } from "../../services/WorkLoader/ListWorkLoadByBarberService.js"; 

export class ListWorkLoadByBarberController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    const barberId = request.user?.sub;

    if (!barberId) {
      return reply.status(401).send({ error: "Não autorizado." });
    }

    try {
      const listService = new ListWorkLoadByBarberService();
      const workLoads = await listService.execute(barberId);

      return reply.status(200).send(workLoads);
    } catch (err: any) {
      return reply.status(400).send({ error: err.message || "Erro ao listar horários." });
    }
  }
}