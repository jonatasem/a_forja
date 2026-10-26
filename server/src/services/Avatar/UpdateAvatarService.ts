import { prisma } from "../../prisma/index.js";
import { cloudinary } from "../../lib/cloudinary.js";
import streamifier from "streamifier";

interface UpdateAvatarProps {
  userId: string;
  fileBuffer: Buffer;
  fileName: string;
}

export class UpdateAvatarService {
  async execute({ userId, fileBuffer }: UpdateAvatarProps) {
    // Verifica se o usuário existe
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error("Usuário não encontrado.");
    }

    // Faz o upload para o Cloudinary usando Stream
    const uploadToCloudinary = (): Promise<any> => {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "a-forja/avatars",
            transformation: [{ width: 400, height: 400, crop: "fill" }], // padroniza a foto quadrada
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );

        streamifier.createReadStream(fileBuffer).pipe(uploadStream);
      });
    };

    const uploadResult = await uploadToCloudinary();

    // Atualiza o avatar no banco de dados (Prisma / MongoDB)
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        avatar: uploadResult.secure_url,
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        role: true,
      },
    });

    return updatedUser;
  }
}