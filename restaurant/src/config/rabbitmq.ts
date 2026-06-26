import amqp from "amqplib";

let channel: amqp.Channel;

export const connectRabbitMQ = async () => {
  const connection = await amqp.connect(process.env.RABBITMQ_URL!);

  channel = await connection.createChannel();

  await channel.assertQueue(process.env.PAYMENT_QUEUE!, {
    durable: true,
  });

  await channel.assertQueue(process.env.RIDER_QUEUE!, {// If the rider changes anything then we will get it through this queue.
    durable: true,
  });


  console.log("🐇 connected To Rabbitmq(restaurant service)");
};

export const getChannel = () => channel;
