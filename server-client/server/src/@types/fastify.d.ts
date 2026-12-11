import "fastify";

declare module "fastify" {
  interface FastifyRequest {
    user?: {
      sub: string; // Unique user identifier
      name?: string | undefined;
      email?: string | undefined;
      phone?: string | undefined;
      role?: string | undefined;
    };
  }
}