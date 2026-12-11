import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { CreateWorkLoadService } from "../../services/WorkLoader/CreateWorkLoadService.js";
import { isManagement } from "../../config/roles.js";
import { dateTimeHelper } from "../../utils/dateTime.js";

const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;

export const createWorkLoadSchema = z
  .object({
    barberId: z.string().min(1, { message: "O ID do barbeiro é obrigatório." }),
    dayOfWeek: z
      .number()
      .int()
      .min(0, { message: "O dia da semana deve ser entre 0 (Domingo) e 6 (Sábado)." })
      .max(6, { message: "O dia da semana deve ser entre 0 (Domingo) e 6 (Sábado)." }),
    startTime: z.string().regex(timeRegex, { message: "Horário inicial inválido. Use o formato HH:mm." }),
    endTime: z.string().regex(timeRegex, { message: "Horário final inválido. Use o formato HH:mm." }),
    // Allow optional or null break times
    breakStart: z.string().regex(timeRegex, { message: "Horário de início do intervalo inválido." }).optional().nullable(),
    breakEnd: z.string().regex(timeRegex, { message: "Horário de fim do intervalo inválido." }).optional().nullable(),
  })
  // Ensure shift end time occurs after start time
  .refine(
    (data) => dateTimeHelper.timeToMinutes(data.endTime) > dateTimeHelper.timeToMinutes(data.startTime),
    { message: "O horário de término deve ser maior que o horário de início.", path: ["endTime"] }
  )
  // Ensure both break bounds are provided together or omitted together
  .refine(
    (data) => !((data.breakStart && !data.breakEnd) || (!data.breakStart && data.breakEnd)),
    { message: "Informe o início e o fim do intervalo, ou deixe ambos vazios.", path: ["breakStart"] }
  )
  // Ensure break interval falls strictly within working hours
  .refine(
    (data) => {
      // Skip break validation when no break is provided
      if (!data.breakStart || !data.breakEnd) return true;

      const start = dateTimeHelper.timeToMinutes(data.startTime);
      const end = dateTimeHelper.timeToMinutes(data.endTime);
      const bStart = dateTimeHelper.timeToMinutes(data.breakStart);
      const bEnd = dateTimeHelper.timeToMinutes(data.breakEnd);

      return bStart >= start && bEnd <= end && bEnd > bStart;
    },
    { message: "O intervalo de almoço/pausa deve estar dentro do horário de expediente.", path: ["breakStart"] }
  );

export class CreateWorkLoadController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Extract role from the authenticated token payload
    const userRole = request.user?.role;

    if (!userRole) {
      return reply.status(401).send({ error: "Sessão inválida ou usuário não autenticado." });
    }

    // Ensure only authorized management roles can create work schedules
    if (!isManagement(userRole)) {
      return reply.status(403).send({
        error: "Acesso negado. Apenas barbeiros podem cadastrar horários.",
      });
    }

    // Validate request payload against Zod schema
    const result = createWorkLoadSchema.safeParse(request.body);

    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      return reply.status(400).send({
        error: "Dados de horário inválidos.",
        details: fieldErrors,
      });
    }

    try {
      const createWorkLoadService = new CreateWorkLoadService();

      const workingHour = await createWorkLoadService.execute({
        ...result.data,
        // Normalize undefined break times to null for Prisma
        breakStart: result.data.breakStart ?? null,
        breakEnd: result.data.breakEnd ?? null,
      });

      return reply.status(201).send(workingHour);
    } catch (err) {
      if (err instanceof Error) {
        return reply.status(400).send({ error: err.message });
      }

      return reply.status(500).send({ error: "Erro interno no servidor." });
    }
  }
}