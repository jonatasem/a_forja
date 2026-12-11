import { prisma } from "../../prisma/index.js";
import { SendWhatsAppMessageService } from "../WhatsApp/SendWhatsAppMessageService.js";
import { dateTimeHelper } from "../../utils/dateTime.js";

export interface CreateAppointmentProps {
  clientId: string;
  barberId: string;
  serviceIds: string[];
  date: string | Date;
}

export class CreateAppointmentService {
  async execute({ clientId, barberId, serviceIds, date }: CreateAppointmentProps) {
    // Parse incoming date preserving literal wall-clock date and time in UTC
    const {
      year,
      monthIndex,
      day,
      hours,
      minutes,
      dateUtc: appointmentDate,
    } = dateTimeHelper.parseWallClockDate(date);

    if (Number.isNaN(appointmentDate.getTime())) {
      throw new Error("Data ou horário fornecido é inválido.");
    }

    // Compare against current São Paulo time shifted to UTC wall-clock with a 5-minute grace buffer
    const spNowWallClock = dateTimeHelper.getNowInSaoPauloWallClock();
    if (appointmentDate.getTime() < spNowWallClock.getTime() - 5 * 60 * 1000) {
      throw new Error("Não é possível criar agendamentos em datas ou horários passados.");
    }

    const client = await prisma.user.findUnique({ where: { id: clientId } });
    if (!client) throw new Error("Cliente não encontrado.");

    // Fetch barber directly by ID and verify BARBER role
    const barber = await prisma.user.findUnique({ where: { id: barberId } });

    console.log(
      "🔍 [DEBUG] Barbeiro encontrado no banco:",
      barber
        ? {
            id: barber.id,
            name: barber.name,
            role: barber.role,
            phone: barber.phone,
          }
        : "NENHUM BARBEIRO ENCONTRADO COM ESSE ID!"
    );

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

    const workStartMinutes = dateTimeHelper.timeToMinutes(workingHour.startTime);
    const workEndMinutes = dateTimeHelper.timeToMinutes(workingHour.endTime);
    const breakStartMinutes = workingHour.breakStart
      ? dateTimeHelper.timeToMinutes(workingHour.breakStart)
      : null;
    const breakEndMinutes = workingHour.breakEnd
      ? dateTimeHelper.timeToMinutes(workingHour.breakEnd)
      : null;

    if (appStartMinutes < workStartMinutes || appEndMinutes > workEndMinutes) {
      throw new Error("O tempo total do serviço ultrapassa o horário de expediente.");
    }

    if (breakStartMinutes !== null && breakEndMinutes !== null) {
      if (appStartMinutes < breakEndMinutes && appEndMinutes > breakStartMinutes) {
        throw new Error("O tempo total do serviço entra em conflito com o intervalo do barbeiro.");
      }
    }

    const startOfDay = new Date(Date.UTC(year, monthIndex, day, 0, 0, 0, 0));
    const endOfDay = new Date(Date.UTC(year, monthIndex, day, 23, 59, 59, 999));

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
      const start = dateTimeHelper.toMinutesFromUtcDate(new Date(app.date));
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

    // 1. Create appointment record in database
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

    // 2. Send WhatsApp notification when barber phone and Evolution API credentials are available
    console.log("🔍 [DEBUG] Verificando se o barbeiro tem telefone:", barber.phone);

    if (barber.phone) {
      const baseUrl = process.env.EVOLUTION_API_URL;
      const instanceName = process.env.EVOLUTION_INSTANCE_NAME;
      const apiKey = process.env.EVOLUTION_API_KEY;

      console.log("🔍 [DEBUG] Variáveis Evolution API carregadas:", {
        baseUrl: baseUrl || "NÃO CONFIGURADA",
        instanceName: instanceName || "NÃO CONFIGURADA",
        apiKey: apiKey ? "CONFIGURADA (oculta)" : "NÃO CONFIGURADA",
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

          console.log(
            `✅ [WHATSAPP] Mensagem enviada com sucesso para o barbeiro no número: ${barber.phone}`
          );
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : String(err);
          console.error("❌ [WHATSAPP ERROR] Falha detalhada ao enviar mensagem:", errorMessage);
        }
      } else {
        console.error(
          "❌ [WHATSAPP] Alguma variável de ambiente da Evolution API está faltando no .env do servidor!"
        );
      }
    } else {
      console.warn("⚠️ [WHATSAPP] O campo 'phone' do barbeiro está vazio ou nulo no banco de dados.");
    }

    console.log("----------------------------------------");
    return appointment;
  }
}