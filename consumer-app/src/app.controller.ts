import { Controller, Get } from '@nestjs/common';
import { Ctx, EventPattern, MessagePattern, Payload, RmqContext } from '@nestjs/microservices';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @MessagePattern('process_order')
  processOrder(data: any): string {
    console.log(`[CONSUMER] Mensagem recebida:`, data);

    // Simule a lógica de negócio, como salvar um pedido no banco de dados
    console.log(`[CONSUMER] Processando o pedido com ID: ${data.id}`);

    return 'Pedido processado com sucesso!';
  }

  @MessagePattern('process_xml')
  async processXml(data: any): Promise<string> {
    console.log(`[CONSUMER] Mensagem recebida. URL para processar: `, data.url)

    try {
      // Aqui, em um projeto real, você faria a chamada HTTP para baixar a XML
      const response = await fetch(data.url)

      if (!response.ok) {
        throw new Error(`Error ao baixar a XML: ${response.statusText}`)
      }

      const xmlContent = await response.text()

      console.log(`[CONSUMER] XML baixada com sucesso. Conteúdo:`, xmlContent.substring(0, 50) + '...')

      return `URL ${data.url} processada com sucesso!`
    } catch (error) {
      console.error(`[CONSUMER] Falha ao processar a XML de ${data.url}:`, error.message)
      throw error;
    }
  }

  @EventPattern('process_xml')
  async processXMl(@Payload() data: any, @Ctx() context: RmqContext): Promise<void> {
    const channel = context.getChannelRef()
    const originalMsg = context.getMessage()

    console.log(`[CONSUMER] Mensagem recebida. URL para processar:`, data.url)

    try {
      // Aqui, faríamos a chamada HTTP para baixar a XML, como no exemplo anterior
      const response = await fetch(data.url);

      if (!response.ok) {
        throw new Error(`[CONSUMER] Logica de processamento concluída para ${data.url}`)
      }

      channel.ack(originalMsg)
    } catch (error) {
      console.error(`[CONSUMER] Falha ao processar a XML de ${data.url}:`, error.message);
      // IMPORTANTE: Em caso de falha, não envie o ACK! 
      // O NestJS e o RabbitMQ vão re-enfileirar a mensagem automaticamente.
      // Você pode também usar a lógica do `nack` para re-enfileirar imediatamente.
      // channel.nack(originalMsg, true); // O 'true' re-enfileira a mensagem
    }

  }
}
