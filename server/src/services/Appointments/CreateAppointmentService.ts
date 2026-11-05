import { prisma } from "../../prisma/index.js";
import { SendWhatsAppMessageService } from "../WhatsApp/SendWhatsAppMessageService.js";

export interface CreateAppointmentProps {
  clientId: string;
  barberId: string;
  serviceIds: string[];
  date: string | Date;
}

function timeToMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export class CreateAppointmentService {
  async execute({ clientId, barberId, serviceIds, date }: CreateAppointmentProps) {
    let year: number, month: number, day: number, hours: number, minutes: number;

    if (typeof date === "string") {
      const cleanDate = date.replace("Z", "");
      const [datePart, timePart = "00:00"] = cleanDate.split(/[T ]/);
      const [y, m, d] = (datePart ?? "").split("-").map(Number);
      const [h, min] = (timePart ?? "").split(":");

      year = y ?? 0;
      month = (m ?? 1) - 1; 
      day = d ?? 1;
      hours = Number(h) ?? 0;
      minutes = Number(min) ?? 0;
    } else {
      year = date.getUTCFullYear();
      month = date.getUTCMonth();
      day = date.getUTCDate();
      hours = date.getUTCHours();
      minutes = date.getUTCMinutes();
    }

    const appointmentDate = new Date(Date.UTC(year, month, day, hours, minutes, 0, 0));

    if (isNaN(appointmentDate.getTime())) {
      throw new Error("Data ou horário fornecido é inválido.");
    }

    const now = new Date();
    const adjustedNowMs = now.getTime() - 3 * 60 * 60 * 1000;

    if (appointmentDate.getTime() < adjustedNowMs - 5 * 60 * 1000) {
      throw new Error("Não é possível criar agendamentos em datas ou horários passados.");
    }

    const client = await prisma.user.findUnique({ where: { id: clientId } });
    if (!client) throw new Error("Cliente não encontrado.");

    // BUSCA O BARBEIRO DIRETAMENTE PELO ID
    const barber = await prisma.user.findUnique({ where: { id: barberId } });
    
    console.log("🔍 [DEBUG] Barbeiro encontrado no banco:", barber ? {
      id: barber.id,
      name: barber.name,
      role: barber.role,
      phone: barber.phone
    } : "NENHUM BARBEIRO ENCONTRADO COM ESSE ID!");

    if (!barber || barber.role !== "BARBER") throw new Error("Barbeiro não encontrado.");

    const services = await prisma.service.findMany({
      where: {
        id: { in: serviceIds },
        active: true,
      },
    });

    if (services.length !== serviceIds.length) {
      throw new Error("Um ou mais serviços selecionados estão inativos ou não existem.");
    }

    const totalDuration = services.reduce((acc, s) => acc + s.duration, 0);
    const dayOfWeek = appointmentDate.getUTCDay();
    
    const appStartMinutes = hours * 60 + minutes;
    const appEndMinutes = appStartMinutes + totalDuration;

    const workingHour = await prisma.workLoad.findFirst({
      where: { barberId, dayOfWeek, active: true },
    });

    if (!workingHour) {
      throw new Error("O barbeiro não atende neste dia da semana.");
    }

    const workStartMinutes = timeToMinutes(workingHour.startTime);
    const workEndMinutes = timeToMinutes(workingHour.endTime);
    const breakStartMinutes = workingHour.breakStart ? timeToMinutes(workingHour.breakStart) : null;
    const breakEndMinutes = workingHour.breakEnd ? timeToMinutes(workingHour.breakEnd) : null;

    if (appStartMinutes < workStartMinutes || appEndMinutes > workEndMinutes) {
      throw new Error("O tempo total do serviço ultrapassa o horário de expediente.");
    }

    if (breakStartMinutes !== null && breakEndMinutes !== null) {
      if (appStartMinutes < breakEndMinutes && appEndMinutes > breakStartMinutes) {
        throw new Error("O tempo total do serviço entra em conflito com o intervalo do barbeiro.");
      }
    }

    const startOfDay = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    const endOfDay = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));

    const existingAppointments = await prisma.appointment.findMany({
      where: {
        barberId,
        date: { gte: startOfDay, lte: endOfDay },
        status: { not: "CANCELED" },
      },
      include: { services: true },
    });

    const scheduleBlocks = await prisma.timeOff.findMany({
      where: {
        barberId,
        startTime: { lte: endOfDay },
        endTime: { gte: startOfDay },
      },
    });

    const hasAppointmentConflict = existingAppointments.some((app) => {
      const appDate = new Date(app.date);
      const start = appDate.getUTCHours() * 60 + appDate.getUTCMinutes();
      const existingDuration = app.services.reduce((acc, s) => acc + s.duration, 0);
      const end = start + existingDuration;
      return appStartMinutes < end && appEndMinutes > start;
    });

    if (hasAppointmentConflict) {
      throw new Error("Este horário já foi reservado ou ultrapassa outro agendamento.");
    }

    const appStartMs = appointmentDate.getTime();
    const appEndMs = appStartMs + totalDuration * 60 * 1000;

    const hasBlockConflict = scheduleBlocks.some((block) => {
      const blockStartMs = new Date(block.startTime).getTime();
      const blockEndMs = new Date(block.endTime).getTime();
      return appStartMs < blockEndMs && appEndMs > blockStartMs;
    });

    if (hasBlockConflict) {
      throw new Error("Horário indisponível devido a um bloqueio na agenda do barbeiro.");
    }

    // 1. Cria o agendamento no banco de dados
    const appointment = await prisma.appointment.create({
      data: {
        clientId,
        barberId,
        serviceIds,
        date: appointmentDate,
        status: "PENDING",
      },
      include: {
        services: true,
        client: { select: { id: true, name: true, email: true, phone: true } },
        barber: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    console.log("🔍 [DEBUG] Agendamento criado com sucesso no banco. ID:", appointment.id);

    // 2. Dispara a notificação via WhatsApp
    console.log("🔍 [DEBUG] Verificando se o barbeiro tem telefone:", barber.phone);

    if (barber.phone) {
      const baseUrl = process.env.EVOLUTION_API_URL;
      const instanceName = process.env.EVOLUTION_INSTANCE_NAME;
      const apiKey = process.env.EVOLUTION_API_KEY;

      console.log("🔍 [DEBUG] Variáveis Evolution API carregadas:", {
        baseUrl: baseUrl || "NÃO CONFIGURADA",
        instanceName: instanceName || "NÃO CONFIGURADA",
        apiKey: apiKey ? "CONFIGURADA (oculta)" : "NÃO CONFIGURADA"
      });

      if (baseUrl && instanceName && apiKey) {
        try {
          const whatsappService = new SendWhatsAppMessageService();

          const formattedDate = appointmentDate.toLocaleDateString("pt-BR", {
            timeZone: "UTC",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          });
          const formattedTime = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

          const message = `🔔 *Novo Agendamento!*\n\nOlá, *${barber.name}*!\nVocê tem um novo cliente agendado.\n\n👤 *Cliente:* ${client.name}\n📅 *Data:* ${formattedDate} às ${formattedTime}\n\nFique atento à sua agenda!`;

          console.log("🔍 [DEBUG] Disparando whatsappService.execute para o número:", barber.phone);

          await whatsappService.execute({
            phone: barber.phone,
            message,
            baseUrl,
            instanceName,
            apiKey,
          });

          console.log(`✅ [WHATSAPP] Mensagem enviada com sucesso para o barbeiro no número: ${barber.phone}`);
        } catch (err: any) {
          console.error("❌ [WHATSAPP ERROR] Falha detalhada ao enviar mensagem:", err.message || err);
        }
      } else {
        console.error("❌ [WHATSAPP] Alguma variável de ambiente da Evolution API está faltando no .env do servidor!");
      }
    } else {
      console.warn("⚠️ [WHATSAPP] O campo 'phone' do barbeiro está vazio ou nulo no banco de dados.");
    }

    console.log("----------------------------------------");
    return appointment;
  }
}