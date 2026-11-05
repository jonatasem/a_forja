export interface SendWhatsAppMessageProps {
  phone: string;
  message: string;
  baseUrl: string;
  instanceName: string;
  apiKey: string;
}

export class SendWhatsAppMessageService {
  async execute({ phone, message, baseUrl, instanceName, apiKey }: SendWhatsAppMessageProps): Promise<void> {
    // Consome a Evolution API para disparo do WhatsApp utilizando os dados validados
    const response = await fetch(`${baseUrl}/message/sendText/${instanceName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": apiKey,
      },
      body: JSON.stringify({
        number: phone,
        text: message,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Erro ao enviar mensagem no WhatsApp: ${errorData}`);
    }
  }
}