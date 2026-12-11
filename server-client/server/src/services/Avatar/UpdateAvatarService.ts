import { prisma } from "../../prisma/index.js";
import { cloudinary } from "../../lib/cloudinary.js";
import type { UploadApiResponse } from "cloudinary";
import streamifier from "streamifier";

interface UpdateAvatarProps {
  userId: string;
  fileBuffer: Buffer;
  fileName: string;
}

export class UpdateAvatarService {
  async execute({ userId, fileBuffer }: UpdateAvatarProps) {
    // Verify user exists before uploading avatar
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error("Usuário não encontrado.");
    }

    // Upload buffer to Cloudinary via stream and standardize to a 400x400 square
    const uploadToCloudinary = (): Promise<UploadApiResponse> => {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "a-forja/avatars",
            transformation: [{ width: 400, height: 400, crop: "fill" }],
          },
          (error, result) => {
            if (error) return reject(error);
            if (!result) {
              return reject(new Error("Falha ao obter resposta do upload no Cloudinary."));
            }
            resolve(result);
          }
        );

        streamifier.createReadStream(fileBuffer).pipe(uploadStream);
      });
    };

    const uploadResult = await uploadToCloudinary();

    // Persist the secure Cloudinary URL on the user profile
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