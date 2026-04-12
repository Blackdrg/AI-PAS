const amqp = require('amqplib');
const logger = require('../middleware/logger');

class QueueService {
  constructor() {
    this.connection = null;
    this.channel = null;
  }

  async connect() {
    try {
      const url = process.env.RABBITMQ_URL || 'amqp://localhost';
      this.connection = await amqp.connect(url);
      this.channel = await this.connection.createChannel();
      
      await this.channel.assertQueue('email_queue', { durable: true });
      await this.channel.assertQueue('notification_queue', { durable: true });
      await this.channel.assertQueue('analytics_queue', { durable: true });
      
      logger.info('RabbitMQ connected');
    } catch (error) {
      logger.error('RabbitMQ connection error:', error);
    }
  }

  async publishToQueue(queue, data) {
    await this.channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)), { persistent: true });
  }

  async consumeQueue(queue, callback) {
    await this.channel.consume(queue, async (msg) => {
      if (msg) {
        const data = JSON.parse(msg.content.toString());
        await callback(data);
        this.channel.ack(msg);
      }
    });
  }
}

module.exports = new QueueService();
