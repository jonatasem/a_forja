import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { SendWhatsAppMessageService } from "../../services/WhatsApp/SendWhatsAppMessageService.js";

// Validação dos dados de entrada com Zod
export const sendWhatsAppSchema = z.object({
  phone: z.string().min(10, { message: "O número de telefone é obrigatório e deve ser válido." }),
  message: z.string().min(1, { message: "A mensagem não pode estar vazia." }),
});

export class SendWhatsAppMessageController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Valida o corpo da requisição
    const result = sendWhatsAppSchema.safeParse(request.body);

    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      return reply.status(400).send({
        error: "Dados inválidos.",
        details: fieldErrors,
      });
    }

    const { phone, message } = result.data;

    // Verificação das variáveis de ambiente no Controller
    const baseUrlExists = process.env.EVOLUTION_API_URL;
    if (!baseUrlExists) {
      return reply.status(500).send({ error: "Informe a baseUrl da Evolution API." });
    }
    const baseUrl = baseUrlExists;

    const instanceNameExists = process.env.EVOLUTION_INSTANCE_NAME;
    if (!instanceNameExists) {
      return reply.status(500).send({ error: "Informe o nome da instância da Evolution API." });
    }
    const instanceName = instanceNameExists;

    const apiKeyExists = process.env.EVOLUTION_API_KEY;
    if (!apiKeyExists) {
      return reply.status(500).send({ error: "Informe a API Key da Evolution API." });
    }
    const apiKey = apiKeyExists;

    try {
      const sendWhatsAppMessageService = new SendWhatsAppMessageService();

      // Executa o disparo repassando as credenciais validadas para o service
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