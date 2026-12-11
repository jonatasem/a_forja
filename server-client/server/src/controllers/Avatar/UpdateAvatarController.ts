import type { FastifyRequest, FastifyReply } from "fastify";
import { UpdateAvatarService } from "../../services/Avatar/UpdateAvatarService.js";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

export class UpdateAvatarController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Extract authenticated user ID from JWT payload
    const userId = request.user?.sub;

    if (!userId) {
      return reply.status(401).send({ error: "Utilizador não autenticado." });
    }

    // Read multipart file upload from request
    const data = await request.file();

    if (!data) {
      return reply.status(400).send({ error: "Nenhuma imagem foi enviada." });
    }

    // Validate image MIME type before processing buffer
    if (!ALLOWED_MIME_TYPES.includes(data.mimetype)) {
      return reply.status(400).send({
        error: "Formato de imagem inválido. Envie PNG, JPG ou WEBP.",
      });
    }

    // Convert uploaded file stream into an in-memory Buffer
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