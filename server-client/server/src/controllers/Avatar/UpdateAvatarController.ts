import type { FastifyRequest, FastifyReply } from "fastify";
import { UpdateAvatarService } from "../../services/Avatar/UpdateAvatarService.js";

export class UpdateAvatarController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    const userId = request.user?.sub;

    if (!userId) {
      return reply.status(401).send({ error: "Utilizador não autenticado." });
    }

    const data = await request.file();

    if (!data) {
      return reply.status(400).send({ error: "Nenhuma imagem foi enviada." });
    }

    const fileBuffer = await data.toBuffer();

    try {
      const updateAvatarService = new UpdateAvatarService();
      const updatedUser = await updateAvatarService.execute({
        userId,
        fileBuffer,
        fileName: data.filename,
      });

      return reply.status(200).send(updatedUser);
    } catch (err) {
      return reply.status(400).send({
        error: err instanceof Error ? err.message : "Erro inesperado ao atualizar a foto de perfil.",
      });
    }
  }
}