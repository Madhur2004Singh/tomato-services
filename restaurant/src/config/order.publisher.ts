import { getChannel } from "./rabbitmq.js";

export const publishEvent = async (type: string, data: any) => {
  const channel = getChannel();

  channel.sendToQueue(
    process.env.ORDER_READY_QUEUE!,// The message goes in the order_ready queue.
    Buffer.from(JSON.stringify({ type, data })),
    { persistent: true }
  );
};

// When ORDER_READY_QUEUE is triggered the message is sent to the rider who are in 500 m radius so that they vcan pick up the order.