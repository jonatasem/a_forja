import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { SendWhatsAppMessageService } from "../../services/WhatsApp/SendWhatsAppMessageService.js";

// Validate request payload with Zod and sanitize phone number
export const sendWhatsAppSchema = z.object({
  phone: z
    .string()
    .transform((val) => val.replace(/\D/g, ""))
    .refine((val) => val.length >= 12 && val.length <= 13, {
      message: "O número de telefone deve conter o DDI (55), DDD e o número.",
    })
    .refine((val) => val.startsWith("55"), {
      message: "O número deve iniciar com o DDI do Brasil (55).",
    }),
  message: z.string().min(1, { message: "A mensagem não pode estar vazia." }),
});

export class SendWhatsAppMessageController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Validate incoming request body against schema
    const result = sendWhatsAppSchema.safeParse(request.body);

    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      return reply.status(400).send({
        error: "Dados inválidos.",
        details: fieldErrors,
      });
    }

    const { phone, message } = result.data;

    // Validate required Evolution API environment variables
    const baseUrl = process.env.EVOLUTION_API_URL;
    if (!baseUrl) {
      return reply.status(500).send({ error: "Informe a baseUrl da Evolution API." });
    }

    const instanceName = process.env.EVOLUTION_INSTANCE_NAME;
    if (!instanceName) {
      return reply.status(500).send({ error: "Informe o nome da instância da Evolution API." });
    }

    const apiKey = process.env.EVOLUTION_API_KEY;
    if (!apiKey) {
      return reply.status(500).send({ error: "Informe a API Key da Evolution API." });
    }

    try {
      const sendWhatsAppMessageService = new SendWhatsAppMessageService();

      // Dispatch message using validated credentials
      await sendWhatsAppMessageService.execute({
        phone,
        message,
        baseUrl,
        instanceName,
        apiKey,
      });

      return reply.status(200).send({
        success: true,
        message: "Mensagem do WhatsApp enviada com sucesso!",
      });
    } catch (err) {
      return reply.status(500).send({
        error: err instanceof Error ? err.message : "Erro inesperado ao enviar mensagem no WhatsApp.",
      });
    }
  }
}