
// When the order got created its payment status was pending.
// Afer the payment has been made the purpose of this file is to change the payment status to paid.

import { getChannel } from "./rabbitmq.js";

export const publishPaymentSuccess = async (payload: {
  orderId: string;
  paymentId: string;
  provider: "razorpay" | "stripe";
}) => {
  const channel = getChannel();

  channel.sendToQueue(
    process.env.PAYMENT_QUEUE!,
    Buffer.from(
      JSON.stringify({
        type: "PAYMENT_SUCCESS",
        data: payload,
      })
    ),
    { persistent: true }// This tells rabbitMQ to store the message even if rabbit MQ restarts.
  );
};

/*
DETAILED ROLE OF RABBIT MQ IN THIS PROJECT

Viewed payment.producer.ts:1-21
Searched for "rabbitmq"
Viewed order.publisher.ts:1-12
Searched for "publishEvent"
Listed directory src
Listed directory config
Viewed orderReady.consumer.ts:1-79

In this project, **RabbitMQ** functions as an asynchronous message broker to facilitate communication between decoupled microservices. Instead of services calling each other synchronously via HTTP (which can lead to timeouts and failures), RabbitMQ handles these interactions asynchronously.

Here are the two main workflows RabbitMQ coordinates:

---

### 1. Payment Confirmation Flow
* **Publisher**: **Utils Service** (`services/utils`)
* **Consumer**: **Restaurant Service** (`services/restaurant`)
* **How it works**: 
  When a payment is successfully verified (via Stripe or Razorpay) in the Utils service, it publishes a `PAYMENT_SUCCESS` event to the queue. The Restaurant service consumes this event to update the order status in the database to `"paid"` and `"placed"` and triggers a real-time socket event notifying the restaurant.

---

### 2. Rider Dispatch Flow
* **Publisher**: **Restaurant Service** (`services/restaurant`)
* **Consumer**: **Rider Service** (`services/rider`)
* **How it works**: 
  When a restaurant marks an order as ready to be picked up, it publishes an `ORDER_READY_FOR_RIDER` event. The Rider service consumes this event, performs a geospatial MongoDB query to find verified riders within a 500-meter radius, and notifies those riders of the available order.

---

### Key Benefits of RabbitMQ in this Architecture:
* **Decoupling**: Services like `utils` (payments) and `rider` (delivery) don't need to know about the inner workings of the `restaurant` service.
* **Resilience**: Messages are published with `{ persistent: true }` and require manual acknowledgement (`channel.ack(msg)`). If the Restaurant or Rider service goes down or restarts, the message is safely held by RabbitMQ and processed once the service recovers, ensuring no payments or orders are lost.
*/