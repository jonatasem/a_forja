import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { CreateAppointmentService } from "../../services/Appointments/CreateAppointmentService.js";

// Validate request payload for creating a new appointment
export const createAppointmentSchema = z.object({
  barberId: z.string().min(1, { message: "O ID do barbeiro é obrigatório." }),
  serviceIds: z
    .array(z.string().min(1))
    .min(1, { message: "Selecione pelo menos um serviço." }),
  // Ensure incoming date string can be parsed as a valid date
  date: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Formato de data inválido.",
  }),
});

export class CreateAppointmentController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Extract authenticated client ID from JWT payload
    const clientId = request.user?.sub;

    if (!clientId) {
      return reply.status(401).send({ error: "Usuário não autenticado." });
    }

    // Validate body fields against Zod schema
    const result = createAppointmentSchema.safeParse(request.body);

    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      return reply.status(400).send({
        error: "Dados inválidos.",
        details: fieldErrors,
      });
    }

    const { barberId, serviceIds, date } = result.data;

    try {
      const createAppointmentService = new CreateAppointmentService();

      // Delegate scheduling rules and persistence to the service layer
      const appointment = await createAppointmentService.execute({
        clientId,
        barberId,
        serviceIds,
        date,
      });

      return reply.status(201).send(appointment);
    } catch (err) {
      // Forward domain validation errors such as overlapping appointments or time-off blocks
      return reply.status(400).send({
        error: err instanceof Error ? err.message : "Erro inesperado ao criar agendamento.",
      });
    }
  }
}