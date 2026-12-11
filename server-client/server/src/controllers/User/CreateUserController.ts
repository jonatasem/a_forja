import type { FastifyRequest, FastifyReply } from "fastify";
import { CreateUserService } from "../../services/User/CreateUserService.js";
import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().min(1, { message: "O nome é obrigatório" }),

  // Validate and sanitize phone number
  phone: z
    .string()
    .transform((val) => val.replace(/\D/g, "")) // Remove non-digit characters (spaces, hyphens, parentheses)
    .refine((val) => val.length >= 12 && val.length <= 13, {
      message: "O telefone deve conter o DDI (55), DDD e o número (Ex: 5518997215026).",
    })
    .refine((val) => val.startsWith("55"), {
      message: "O número deve iniciar com o DDI do Brasil (55).",
    }),

  email: z.email({ message: "Formato de e-mail inválido" }),
  password: z.string().min(6, { message: "A senha deve ter pelo menos 6 caracteres" }),
});

// Automatically infer 'CreateUserProps' type when new fields are added to the schema above
export type CreateUserProps = z.infer<typeof createUserSchema>;

export class CreateUserController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Perform non-throwing validation via safeParse
    const result = createUserSchema.safeParse(request.body);

    // Return 400 with field errors when validation fails
    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);

      // Return exact fields that failed validation
      return reply.status(400).send({
        error: "Dados de requisição inválidos.",
        details: fieldErrors,
      });
    }

    // 'result.data' already contains the sanitized phone number (e.g., 5518997215026)
    const { name, phone, email, password } = result.data;

    try {
      const createUserService = new CreateUserService();
      await createUserService.execute({ name, phone, email, password });

      return reply
        .status(201)
        .send({ message: "Usuário criado com sucesso." });
    } catch (error) {
      if (error instanceof Error) {
        return reply
          .status(400)
          .send({ error: error.message });
      }

      return reply
        .status(500)
        .send({ error: "Erro interno no servidor." });
    }
  }
}