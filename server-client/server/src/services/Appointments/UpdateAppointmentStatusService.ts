import { prisma } from "../../prisma/index.js";
import { SendWhatsAppMessageService } from "../WhatsApp/SendWhatsAppMessageService.js";
import { isManagement } from "../../config/roles.js";

export interface UpdateAppointmentStatusDTO {
  appointmentId: string;
  status: "CONFIRMED" | "FINISHED" | "CANCELED";
  userId: string;
  userRole?: string | undefined;
}

export class UpdateAppointmentStatusService {
  async execute({
    appointmentId,
    status,
    userId,
    userRole,
  }: UpdateAppointmentStatusDTO) {
    // Fetch appointment by ID
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) {
      throw new Error("Agendamento não encontrado.");
    }

    // Ensure caller has management role and owns the appointment as assigned barber
    if (!isManagement(userRole) || appointment.barberId !== userId) {
      throw new Error("Você não tem permissão para alterar o status deste agendamento.");
    }

    // Update status and include related client, barber, and services data
    const updatedAppointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status },
      include: {
        services: true,
        client: { select: { id: true, name: true, email: true, phone: true } },
        barber: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    // Send WhatsApp notification to client when status changes to CONFIRMED or CANCELED
    if ((status === "CONFIRMED" || status === "CANCELED") && updatedAppointment.client?.phone) {
      const baseUrl = process.env.EVOLUTION_API_URL;
      const instanceName = process.env.EVOLUTION_INSTANCE_NAME;
      const apiKey = process.env.EVOLUTION_API_KEY;

      if (baseUrl && instanceName && apiKey) {
        try {
          const whatsappService = new SendWhatsAppMessageService();

          // Format stored appointment date and time in UTC matching persisted wall-clock values
          const appDate = new Date(updatedAppointment.date);
          const formattedDate = appDate.toLocaleDateString("pt-BR", {
            timeZone: "UTC",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          });
          const formattedTime = appDate.toLocaleTimeString("pt-BR", {
            timeZone: "UTC",
            hour: "2-digit",
            minute: "2-digit",
          });

          let message = "";
          if (status === "CONFIRMED") {
            message = `🎉 *Agendamento Confirmado!*\n\nOlá, *${updatedAppointment.client.name}*!\nO seu horário com *${updatedAppointment.barber?.name}* para o dia *${formattedDate} às ${formattedTime}* foi *confirmado* com sucesso!\n\nTe esperamos na barbearia! 💈`;
          } else if (status === "CANCELED") {
            message = `❌ *Agendamento Cancelado*\n\nOlá, *${updatedAppointment.client.name}*!\nInformamos que o seu agendamento com *${updatedAppointment.barber?.name}* para o dia *${formattedDate} às ${formattedTime}* foi *cancelado*.\n\nSe tiver dúvidas, entre em contato conosco.`;
          }

          await whatsappService.execute({
            phone: updatedAppointment.client.phone,
            message,
            baseUrl,
            instanceName,
            apiKey,
          });

          console.log(
            `[WHATSAPP CLIENTE] Mensagem de status (${status}) enviada com sucesso para: ${updatedAppointment.client.phone}`
          );
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : String(err);
          console.error("[WHATSAPP ERROR] Falha ao enviar notificação para o cliente:", errorMessage);
        }
      } else {
        console.error("[WHATSAPP] Variáveis de ambiente da Evolution API não configuradas.");
      }
    }

    return updatedAppointment;
  }
}