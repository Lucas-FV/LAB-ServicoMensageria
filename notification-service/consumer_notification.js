// notification-service/consumer_notifications.js
const amqp = require('amqplib');

const RABBITMQ_URL = 'amqp://guest:guest@localhost:5672';
const EXCHANGE_NAME = 'shopping_events';
const ROUTING_KEY_BINDING = 'list.checkout.#'; // Pega tudo que começa com "list.checkout"
const QUEUE_NAME = 'notification_log_queue';

async function startConsumerA() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();

        await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });
        const q = await channel.assertQueue(QUEUE_NAME, { durable: true });

        console.log(`[Consumer A] Fila "${QUEUE_NAME}" assegurada com sucesso.`);
        
        await channel.bindQueue(q.queue, EXCHANGE_NAME, ROUTING_KEY_BINDING);
        
        console.log('[Consumer A] Aguardando mensagens...');
        
        channel.consume(q.queue, (msg) => {
            if (msg.content) {
                const data = JSON.parse(msg.content.toString());
                
                // REQUISITO DO TRABALHO:
                console.log(`[Consumer A] MENSAGEM RECEBIDA:`);
                console.log(`> Enviando comprovante da lista [${data.listId}] para o usuário [${data.userEmail}]`);
                
                channel.ack(msg); // Confirma que a mensagem foi processada
            }
        }, { noAck: false }); // 'noAck: false' exige a confirmação (ack)

    } catch (error) {
        console.error('[Consumer A] Erro:', error);
    }
}

startConsumerA();