import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService,
    @Inject('ORDER_SERVICE') private readonly client: ClientProxy
  ) { }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/send-order')
  async sendOrder() {
    const orderId = new Date().getTime()
    console.log(`[PRODUCER] Enviando pedido com ID ${orderId} para a fila...`);

    // O método .emit() envia uma mensagem para o tópico/padrão 'process_order'
    this.client.emit('process_order', { id: orderId, product: 'book' });

    return { message: 'Pedido enviado com sucesso!' };
  }

  @Get('/send-xmls')
  async fetchAndSendXmls() {
    console.log('[PRODUCER] Simulando chamada a API para obter URLs...')

    const mockXmlUrls = [
      'http://httpbin.org/xml',
      'http://httpbin.org/xml',
      'http://httpbin.org/xml',
      'http://httpbin.org/xml',
    ]

    mockXmlUrls.forEach((url, index) => {
      this.client.emit('process_xml', { id: index + 1, url: url })
      console.log(`[PRODUCER] URL ${url} enviada para a fila.`)
    })

    return { message: 'URLs de XMLs enviadas com sucesso para a fila.' }
  }
}
