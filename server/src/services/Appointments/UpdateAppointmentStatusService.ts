import { prisma } from "../../prisma/index.js";
import { SendWhatsAppMessageService } from "../WhatsApp/SendWhatsAppMessageService.js"; // <-- Importa o serviço do WhatsApp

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
    // Procura o agendamento no banco de dados
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) {
      throw new Error("Agendamento não encontrado.");
    }

    // Garante permissão: apenas o barbeiro designado ou um administrador pode alterar o estado
    if (userRole !== "ADMIN" && appointment.barberId !== userId) {
      throw new Error("Você não tem permissão para alterar o status deste agendamento.");
    }

    // Atualiza e retorna o registo com as relações populadas (trazendo client e barber com phone)
    const updatedAppointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status },
      include: {
        services: true,
        client: { select: { id: true, name: true, email: true, phone: true } },
        barber: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    // =========================================================================
    // DISPARO DA NOTIFICAÇÃO VIA WHATSAPP PARA O CLIENTE
    // =========================================================================
    // Disparamos apenas se o status alterado for CONFIRMED ou CANCELED e o cliente tiver telefone
    if ((status === "CONFIRMED" || status === "CANCELED") && updatedAppointment.client?.phone) {
      const baseUrl = process.env.EVOLUTION_API_URL;
      const instanceName = process.env.EVOLUTION_INSTANCE_NAME;
      const apiKey = process.env.EVOLUTION_API_KEY;

      if (baseUrl && instanceName && apiKey) {
        try {
          const whatsappService = new SendWhatsAppMessageService();

          // Formata a data do agendamento para o padrão brasileiro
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

          // Define a mensagem com base no novo status
          let message = "";
          if (status === "CONFIRMED") {
            message = `🎉 *Agendamento Confirmado!*\n\nOlá, *${updatedAppointment.client.name}*!\nO seu horário com *${updatedAppointment.barber?.name}* para o dia *${formattedDate} às ${formattedTime}* foi *confirmado* com sucesso!\n\nTe esperamos na barbearia! 💈`;
          } else if (status === "CANCELED") {
            message = `❌ *Agendamento Cancelado*\n\nOlá, *${updatedAppointment.client.name}*!\nInformamos que o seu agendamento com *${updatedAppointment.barber?.name}* para o dia *${formattedDate} às ${formattedTime}* foi *cancelado*.\n\nSe tiver dúvidas, entre em contato conosco.`;
          }

          // Envia a mensagem para o número do cliente
          await whatsappService.execute({
            phone: updatedAppointment.client.phone,
            message,
            baseUrl,
            instanceName,
            apiKey,
          });

          console.log(`[WHATSAPP CLIENTE] Mensagem de status (${status}) enviada com sucesso para: ${updatedAppointment.client.phone}`);
        } catch (err: any) {
          console.error("[WHATSAPP ERROR] Falha ao enviar notificação para o cliente:", err.message || err);
        }
      } else {
        console.error("[WHATSAPP] Variáveis de ambiente da Evolution API não configuradas.");
      }
    }

    return updatedAppointment;
  }
}