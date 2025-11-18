// list-service/index.js
const express = require('express');
const { connectRabbit, publishMessage } = require('./rabbitClient');

const app = express();
app.use(express.json()); // Para entender JSON no body

/*
 * =============================================================
 * O ENDPOINT DE CHECKOUT
 * =============================================================
 */
app.post('/lists/:id/checkout', async (req, res) => {
    const listId = req.params.id;

    // 1. Dados para o evento
    const eventData = {
        listId: listId,
        userEmail: 'usuario@exemplo.com', // Simulado
        timestamp: new Date(),
        items: [ { id: 1, qtd: 2 }, { id: 5, qtd: 1 } ] // Simulado
    };

    // 2. Routing Key
    const routingKey = 'list.checkout.completed';

    try {
        // 3. Publicar a mensagem
        await publishMessage(routingKey, eventData);

        // 4. Retornar "202 Accepted"
        console.log(`[API] Checkout da lista ${listId} recebido. Publicando evento.`);
        res.status(202).json({ 
            message: 'Solicitação de checkout recebida.' 
        });

    } catch (error) {
        console.error('Erro ao publicar a mensagem:', error);
        res.status(500).send('Erro interno.');
    }
});

// Inicia o servidor e conecta ao RabbitMQ
const PORT = 3000; // Porta para a API do "List Service"
app.listen(PORT, () => {
    console.log(`List Service (Producer) rodando na porta ${PORT}`);
    connectRabbit(); // Conecta ao RabbitMQ ao iniciar
});