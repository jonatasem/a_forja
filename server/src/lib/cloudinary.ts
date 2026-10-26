import { v2 as cloudinary } from "cloudinary";

// Configuração automática utilizando a CLOUDINARY_URL do .env
cloudinary.config({
  secure: true,
});

export { cloudinary };