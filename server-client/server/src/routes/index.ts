import type {
  FastifyInstance,
  FastifyRequest,
  FastifyReply,
} from "fastify";

import { authenticate } from "../middlewares/auth.js";
import { CreateUserController } from "../controllers/User/CreateUserController.js";
import { LoginUserController } from "../controllers/Login/LoginUserController.js";
import { CreateServiceController } from "../controllers/Service/CreateServiceController.js";
import { ListServiceController } from "../controllers/Service/ListServiceController.js";
import { CreateWorkLoadController } from "../controllers/WorkLoad/CreateWorkLoadController.js";
import { CreateAppointmentController } from "../controllers/Appointments/CreateAppointmentController.js";
import { ListWorkLoadController } from "../controllers/WorkLoad/ListWorkLoadController.js";
import { ListBarberController } from "../controllers/Barber/ListBarberController.js";
import { ListAppointmentController } from "../controllers/Appointments/ListAppointmentController.js";
import { UpdateAppointmentStatusController } from "../controllers/Appointments/UpdateAppointmentStatusController.js";
import { ForgotPasswordController } from "../controllers/PasswordReset/ForgotPasswordController.js";
import { ResetPasswordController } from "../controllers/PasswordReset/ResetPasswordController.js";
import { CreateTimeOffController } from "../controllers/TimeOff/TimeOffController.js";
import { CheckNumberPhoneController } from "../controllers/Login/CheckNumberPhoneController.js";
import { UpdateAvatarController } from "../controllers/Avatar/UpdateAvatarController.js";
import { DetailUserController } from "../controllers/User/DetailUserController.js";
import { GetUsersController } from "../controllers/User/GetUsersController.js";
import { SendWhatsAppMessageController } from "../controllers/WhatsApp/SendWhatsAppMessageController.js";

export async function routes(fastify: FastifyInstance) {
  // POST /api/auth/register - Register new clients
  fastify.post(
    "/api/auth/register",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createUserController = new CreateUserController();
      return createUserController.handle(request, reply);
    }
  );

  // POST /api/auth/check - Check if client phone number exists before login
  fastify.post(
    "/api/auth/check",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const checkNumberPhone = new CheckNumberPhoneController();
      return checkNumberPhone.handle(request, reply);
    }
  );

  // POST /api/auth/login - User login (returns a JWT token or creates a session)
  fastify.post(
    "/api/auth/login",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const loginUserController = new LoginUserController();
      return loginUserController.handle(request, reply);
    }
  );

  // Request password recovery (sends email/generates token)
  fastify.post(
    "/api/auth/forgot-password",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const forgotPasswordController = new ForgotPasswordController();
      return forgotPasswordController.handle(request, reply);
    }
  );

  // Reset password using token
  fastify.post(
    "/api/auth/reset-password",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const resetPasswordController = new ResetPasswordController();
      return resetPasswordController.handle(request, reply);
    }
  );

  // FROM THIS POINT ON, AUTHENTICATION IS REQUIRED, ALL ROLES HAVE ACCESS

  // GET /api/services - List all available services (e.g., Haircut, Beard, Combo)
  fastify.get(
    "/api/services",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listServiceController = new ListServiceController();
      return listServiceController.handle(request, reply);
    }
  );

  // GET /api/barbers - List barbershop barbers (with photo, bio, and specialties)
  fastify.get(
    "/api/barbers",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listBarberController = new ListBarberController();
      return listBarberController.handle(request, reply);
    }
  );

  // Create a new appointment
  fastify.post(
    "/api/appointments",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createAppointmentController = new CreateAppointmentController();
      return createAppointmentController.handle(request, reply);
    }
  );

  // GET /api/users/me - Return profile data of the authenticated user
  fastify.get(
    "/api/users/me",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const detailUserController = new DetailUserController();
      return detailUserController.handle(request, reply);
    }
  );

  // GET /api/availability - Query available time slots (usually receives date, barberId, and serviceId)
  fastify.get(
    "/api/availability",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listWorkLoadController = new ListWorkLoadController();
      return listWorkLoadController.handle(request, reply);
    }
  );

  // Route to update avatar (Client or Barber)
  fastify.patch(
    "/api/users/avatar",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const updateAvatarController = new UpdateAvatarController();
      return updateAvatarController.handle(request, reply);
    }
  );

  // PROTECTED FOR BARBER / ADMIN LEVEL

  // GET /api/admin/users - Return client data
  fastify.get(
    "/api/admin/users",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const getUsersController = new GetUsersController();
      return getUsersController.handle(request, reply);
    }
  );

  // POST /api/admin/services - Register a new service in the system
  fastify.post(
    "/api/admin/services",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createServiceController = new CreateServiceController();
      return createServiceController.handle(request, reply);
    }
  );

  // Register working hours (POST)
  fastify.post(
    "/api/barbers/work-loads",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createWorkLoadController = new CreateWorkLoadController();
      return createWorkLoadController.handle(request, reply);
    }
  );

  // List barber working hours (GET)
  fastify.get(
    "/api/barbers/work-loads",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listWorkLoadController = new ListWorkLoadController();
      return listWorkLoadController.handle(request, reply);
    }
  );

  // GET /api/appointments - List all barbershop appointments
  fastify.get(
    "/api/appointments",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listAppointmentController = new ListAppointmentController();
      return listAppointmentController.handle(request, reply);
    }
  );

  // Schedule block (Time off / Exceptions)
  fastify.post(
    "/api/barbers/time-offs",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createTimeOffController = new CreateTimeOffController();
      return createTimeOffController.handle(request, reply);
    }
  );

  // PATCH /api/admin/appointments/status - Update appointment status
  fastify.patch(
    "/api/admin/appointments/status",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const updateAppointmentStatusController = new UpdateAppointmentStatusController();
      return updateAppointmentStatusController.handle(request, reply);
    }
  );

  // Route to test sending WhatsApp messages in isolation
  fastify.post(
    "/api/send/whatsapp",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const sendWhatsAppController = new SendWhatsAppMessageController();
      return sendWhatsAppController.handle(request, reply);
    }
  );
}