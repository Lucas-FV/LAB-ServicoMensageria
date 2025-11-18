// list-service/rabbitClient.js
const amqp = require('amqplib');

const RABBITMQ_URL = 'amqp://guest:guest@localhost:5672';
const EXCHANGE_NAME = 'shopping_events';
let channel = null;

async function connectRabbit() {
    if (channel) return channel;
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        channel = await connection.createChannel();
        await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });
        console.log('Conectado ao RabbitMQ (Producer)');
        return channel;
    } catch (error) {
        console.error('Erro ao conectar ao RabbitMQ:', error);
        process.exit(1);
    }
}

async function publishMessage(routingKey, message) {
    if (!channel) {
        await connectRabbit();
    }
    const payload = Buffer.from(JSON.stringify(message));
    console.log(`Publicando msg com chave: ${routingKey}`);
    channel.publish(EXCHANGE_NAME, routingKey, payload, { persistent: true });
}

module.exports = {
    connectRabbit,
    publishMessage
};