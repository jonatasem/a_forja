import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { CreateTimeOffService } from "../../services/TimeOff/CreateTimeOffService.js";
import { isManagement } from "../../config/roles.js";

export const createTimeOffSchema = z.object({
  barberId: z.string().min(1, { message: "O ID do barbeiro é obrigatório." }),
  startTime: z.string().min(1, { message: "A data/hora inicial é obrigatória." }),
  endTime: z.string().min(1, { message: "A data/hora final é obrigatória." }),
});

export class CreateTimeOffController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Extract authenticated user ID and role from JWT payload
    const userId = request.user?.sub;
    const userRole = request.user?.role;

    if (!userId) {
      return reply.status(401).send({ error: "Id não autenticado." });
    }

    if (!userRole) {
      return reply.status(401).send({ error: "Role não autenticado." });
    }

    // Ensure only authorized management roles can register time-off
    if (!isManagement(userRole)) {
      return reply.status(403).send({
        error: "Acesso negado. Apenas barbeiros têm permissão para cadastrar folga.",
      });
    }

    // Validate request body against Zod schema
    const result = createTimeOffSchema.safeParse(request.body);

    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      return reply.status(400).send({ error: "Dados inválidos.", details: fieldErrors });
    }

    const { barberId, startTime, endTime } = result.data;

    // Ensure the authenticated user only registers time-off for their own barber ID
    if (userId !== barberId) {
      return reply.status(403).send({
        error: "Você não tem permissão para cadastrar folga para este barbeiro.",
      });
    }

    try {
      const createTimeOffService = new CreateTimeOffService();
      const timeOff = await createTimeOffService.execute({
        barberId,
        startTime,
        endTime,
        userId,
        userRole,
      });

      return reply.status(201).send(timeOff);
    } catch (err) {
      // Forward domain error message when available
      return reply.status(400).send({
        error: err instanceof Error ? err.message : "Erro ao cadastrar folga/bloqueio.",
      });
    }
  }
}