import fastify from "fastify";
import cors from "@fastify/cors";
import fastifyMultipart from "@fastify/multipart";
import { routes } from "./routes/index.js";
import dotenv from "dotenv";

dotenv.config();

export async function buildApp() {
  const app = fastify({
    logger: false,
  });

  const urlDevelop = process.env.URL_DEVELOP;

  if (!urlDevelop) {
    throw new Error("Informe a URL_DEVELOP do frontend.");
  }

  // Configure CORS
  await app.register(cors, {
    origin: urlDevelop,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  // Register fastify-multipart (with size limit)
  await app.register(fastifyMultipart, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5 Megabytes
    },
  });

  // Register routes
  await app.register(routes);

  return app;
}