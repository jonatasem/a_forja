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
  // POST /api/auth/register - Cadastro de novos clientes.
  fastify.post(
    "/api/auth/register",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createUserController = new CreateUserController();
      return createUserController.handle(request, reply);
    }
  );

  // POST /api/auth/check - Verifica se o número do cliente existe antes do login
  fastify.post(
    "/api/auth/check",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const checkNumberPhone = new CheckNumberPhoneController();
      return checkNumberPhone.handle(request, reply);
    }
  );

  // POST /api/auth/login - Login do usuário (retorna um token JWT ou cria uma sessão).
  fastify.post(
    "/api/auth/login",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const loginUserController = new LoginUserController();
      return loginUserController.handle(request, reply);
    }
  );

  // Solicitar recuperação de senha (envia e-mail/gera token)
  fastify.post(
    "/api/auth/forgot-password",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const forgotPasswordController = new ForgotPasswordController();
      return forgotPasswordController.handle(request, reply);
    }
  );

  // Redefinir senha com token
  fastify.post(
    "/api/auth/reset-password",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const resetPasswordController = new ResetPasswordController();
      return resetPasswordController.handle(request, reply);
    }
  );

  // A PARTIR DAQUI, PRECISA ESTAR LOGADO, MAS TODOS NÍVEIS TEM ACESSO.

  // GET /api/services - Lista todos os serviços disponíveis (ex: Corte, Barba, Combo)
  fastify.get(
    "/api/services",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listServiceController = new ListServiceController();
      return listServiceController.handle(request, reply);
    }
  );

  // GET /api/barbers - Lista os barbeiros da barbearia (com foto, bio e especialidades).
  fastify.get(
    "/api/barbers",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listBarberController = new ListBarberController();
      return listBarberController.handle(request, reply);
    }
  );

  // Cria um novo agendamento
  fastify.post(
    "/api/appointments",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createAppointmentController = new CreateAppointmentController();
      return createAppointmentController.handle(request, reply);
    }
  );

  // GET /api/users/me - Retorna os dados do perfil do usuário logado
  fastify.get(
    "/api/users/me",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const detailUserController = new DetailUserController();
      return detailUserController.handle(request, reply);
    }
  );

  // GET /api/availability - Consulta horários livres (geralmente recebe parâmetros como date, barberId e serviceId)
  fastify.get(
    "/api/availability",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listWorkLoadController = new ListWorkLoadController();
      return listWorkLoadController.handle(request, reply);
    }
  );

  // Rota para atualizar avatar (Cliente ou Barbeiro)
  fastify.patch(
    "/api/users/avatar",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const updateAvatarController = new UpdateAvatarController();
      return updateAvatarController.handle(request, reply);
    }
  );

  // PROTEGIDAS PARA NIVEL BARBEIRO / ADMIN

  // GET /api/admin/users - Retorna os dados dos clientes
  fastify.get(
    "/api/admin/users",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const getUsersController = new GetUsersController();
      return getUsersController.handle(request, reply);
    }
  );

  // POST /api/admin/services - Cadastra um novo serviço no sistema.
  fastify.post(
    "/api/admin/services",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createServiceController = new CreateServiceController();
      return createServiceController.handle(request, reply);
    }
  );

  // CADASTRA horário de trabalho (POST)
  fastify.post(
    "/api/barbers/work-loads",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createWorkLoadController = new CreateWorkLoadController();
      return createWorkLoadController.handle(request, reply);
    }
  );

  // LISTA os horários de trabalho do barbeiro (GET) 
  fastify.get(
    "/api/barbers/work-loads",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listWorkLoadController = new ListWorkLoadController();
      return listWorkLoadController.handle(request, reply);
    }
  );

  // GET /api/appointments - Lista todos os agendamentos da barbearia
  fastify.get(
    "/api/appointments",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const listAppointmentController = new ListAppointmentController();
      return listAppointmentController.handle(request, reply);
    }
  );

  // Bloqueio de agenda (Folgas / Exceções)
  fastify.post(
    "/api/barbers/time-offs",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const createTimeOffController = new CreateTimeOffController();
      return createTimeOffController.handle(request, reply);
    }
  );

  // PATCH /api/admin/appointments/status - Atualiza o status de um agendamento
  fastify.patch(
    "/api/admin/appointments/status",
    { onRequest: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const updateAppointmentStatusController = new UpdateAppointmentStatusController();
      return updateAppointmentStatusController.handle(request, reply);
    }
  );

  // Rota para testar o envio de WhatsApp isoladamente
  fastify.post(
    "/api/send/whatsapp",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const sendWhatsAppController = new SendWhatsAppMessageController();
      return sendWhatsAppController.handle(request, reply);
    }
  );
}