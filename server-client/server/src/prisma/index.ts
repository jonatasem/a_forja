import { PrismaClient } from "@prisma/client";

// Instantiate a shared PrismaClient instance for database operations
export const prisma = new PrismaClient();