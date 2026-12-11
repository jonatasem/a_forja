import { v2 as cloudinary } from "cloudinary";

// Automatic configuration using CLOUDINARY_URL from .env
cloudinary.config({
  secure: true,
});

export { cloudinary };