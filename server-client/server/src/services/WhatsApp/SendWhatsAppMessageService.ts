export interface SendWhatsAppMessageProps {
  phone: string;
  message: string;
  baseUrl: string;
  instanceName: string;
  apiKey: string;
}

export class SendWhatsAppMessageService {
  async execute({ phone, message, baseUrl, instanceName, apiKey }: SendWhatsAppMessageProps): Promise<void> {
    // Normalize base URL to avoid duplicate slashes when building the endpoint
    const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");

    // Send text message through Evolution API
    const response = await fetch(`${normalizedBaseUrl}/message/sendText/${instanceName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: apiKey,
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