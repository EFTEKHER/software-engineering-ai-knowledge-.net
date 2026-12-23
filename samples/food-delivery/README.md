# Khabar: a food delivery system in .NET 10

A complete learning project: microservices, DDD, CQRS, RabbitMQ, SignalR, gRPC, Blazor, tests and Docker.
Every step is explained in easy Bangla and English at **https://dotnet-mastery.vercel.app/#learn/delivery**

## Run it

```bash
cp env.example .env            # change the values
docker compose up --build
```

| What | Where |
|---|---|
| Shop and kitchen screen | http://localhost:8090 (kitchen login: `kitchen@food.local`, password from `.env`) |
| Gateway | http://localhost:8080 |
| Traces | http://localhost:16686 |

```bash
dotnet test                    # 19 tests, needs Docker for the real database and broker
dotnet run demo.cs             # one day in the shop, from the outside (KITCHEN_PASSWORD must match .env)
bash chaos.sh                  # stop services on purpose, no order is lost
```

## The parts

```
Browser -> Web (Blazor) -> Gateway (YARP) -> Users    login, JWT
                                          -> Menu     controllers, cache, gRPC server
                                          -> Orders   DDD, CQRS, saga, outbox
                                          -> Kitchen  tickets
                                          -> Live     SignalR
Orders <-> RabbitMQ <-> Payments (worker) -> FakeBank
                    <-> Kitchen
                     -> Live -> the phone of the customer
```

Rules: one database per service, events only through the outbox, no service reads another service's tables.

## Before a real company uses it

A real payment provider, TLS everywhere, one RabbitMQ user per service, secrets in a vault, migrations in the pipeline
instead of at start, a RabbitMQ cluster of 3, backups, alarms on the `.dead` queues, and a load test.
