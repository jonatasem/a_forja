import type { FastifyRequest, FastifyReply } from "fastify";
import { ListWorkLoadByBarberService } from "../../services/WorkLoader/ListWorkLoadByBarberService.js";
import { isManagement } from "../../config/roles.js";

export class ListWorkLoadByBarberController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Extract authenticated barber ID and role from JWT payload
    const barberId = request.user?.sub;
    const userRole = request.user?.role;

    if (!barberId) {
      return reply.status(401).send({ error: "Não autorizado." });
    }

    if (!userRole) {
      return reply.status(401).send({ error: "Role não autenticado." });
    }

    // Ensure only authorized management roles can view barber work schedules
    if (!isManagement(userRole)) {
      return reply.status(403).send({
        error: "Acesso negado. Apenas barbeiros têm permissão para listar horários.",
      });
    }

    try {
      const listService = new ListWorkLoadByBarberService();
      const workLoads = await listService.execute(barberId);

      return reply.status(200).send(workLoads);
    } catch (err) {
      // Avoid using any; narrow error safely before reading message
      return reply.status(400).send({
        error: err instanceof Error ? err.message : "Erro ao listar horários.",
      });
    }
  }
}