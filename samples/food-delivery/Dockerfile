# One file for all services:  docker build --build-arg PROJECT=Orders.Api .
# not alpine here: the gRPC tool needs a normal Linux
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG PROJECT
WORKDIR /code
COPY Directory.*.props ./
COPY src ./src
RUN dotnet publish src/$PROJECT -c Release -o /app -p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine
ARG PROJECT
WORKDIR /app
COPY --from=build /app .
ENV DLL=$PROJECT.dll
USER app
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec dotnet $DLL"]
