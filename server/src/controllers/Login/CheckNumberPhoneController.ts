import type { FastifyRequest, FastifyReply } from "fastify";
import { CheckNumberPhoneService } from "../../services/Login/CheckNumberPhoneService.js";

import z from "zod";

export const checkNumberSchema = z.object({
  phone: z.string().min(1, { message: 'O telefone é obrigatório.' }),
});

export type LoginProps = z.infer<typeof checkNumberSchema>;

export class CheckNumberPhoneController{
    async handle(request: FastifyRequest, reply: FastifyReply) {

    const result = checkNumberSchema.safeParse(request.body);

        if (!result.success) {
            const { fieldErrors } = z.flattenError(result.error);
            
            return reply.status(400).send({
                error: 'Dados de login inválidos.',
                details: fieldErrors,
            });
        }

        const { phone } = result.data;

        try {
              const checkNumberService = new CheckNumberPhoneService();
              const dataCheckNumberService = await checkNumberService.execute({ phone });
        
              return reply.status(200).send({...dataCheckNumberService});
            } catch (error) {
              if (error instanceof Error) {
                return reply.status(400).send({ error: error.message });
              }
        
              return reply.status(500).send({ error: 'Erro interno no servidor.' });
        }
    }
}