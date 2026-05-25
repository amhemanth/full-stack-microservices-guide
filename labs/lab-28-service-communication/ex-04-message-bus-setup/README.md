# Exercise 28.04: Message Bus Setup (RabbitMQ)

##  Goal
We need an asynchronous way to communicate. We will use **RabbitMQ** as our Message Broker.

##  Instructions

### 1. Update Docker Compose
Add RabbitMQ to docker-compose.yml:

`yaml
  rabbitmq:
    image: masstransit/rabbitmq
    ports:
      - "5672:5672"   # AMQP port
      - "15672:15672" # Management UI
    environment:
      - RABBITMQ_DEFAULT_USER=guest
      - RABBITMQ_DEFAULT_PASS=guest
`

### 2. Run it
`ash
docker-compose up -d rabbitmq
`

### 3. Verify
Open http://localhost:15672.
Login with guest / guest.
You should see the RabbitMQ Management Dashboard.

##  Verification
- Dashboard is accessible.
- No queues created yet.
