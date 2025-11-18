// analytics-service/consumer_analytics.js
const amqp = require('amqplib');

const RABBITMQ_URL = 'amqp://guest:guest@localhost:5672';
const EXCHANGE_NAME = 'shopping_events';
const ROUTING_KEY_BINDING = 'list.checkout.#'; // Escuta o MESMO evento
const QUEUE_NAME = 'analytics_queue'; // Mas tem sua PRÓPRIA fila

async function startConsumerB() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();

        await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });
        const q = await channel.assertQueue(QUEUE_NAME, { durable: true });

        await channel.bindQueue(q.queue, EXCHANGE_NAME, ROUTING_KEY_BINDING);

        console.log('[Consumer B] Aguardando mensagens...');

        channel.consume(q.queue, (msg) => {
            if (msg.content) {
                const data = JSON.parse(msg.content.toString());

                // REQUISITO DO TRABALHO:
                const totalGasto = (Math.random() * 100).toFixed(2); // Simulação
                console.log(`[Consumer B] MENSAGEM RECEBIDA:`);
                console.log(`> Calculando estatísticas da lista [${data.listId}]. Total gasto: R$ ${totalGasto}`);

                channel.ack(msg); // Confirma que a mensagem foi processada
            }
        }, { noAck: false });

    } catch (error) {
        console.error('[Consumer B] Erro:', error);
    }
}

startConsumerB(); 