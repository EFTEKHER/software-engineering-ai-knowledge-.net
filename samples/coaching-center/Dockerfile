FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish src/Coaching.Web -c Release -o /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .
RUN mkdir -p /data /app/logs && chown -R app /data /app/logs
USER app
ENV ConnectionStrings__Db="Data Source=/data/coaching.db"
ENTRYPOINT ["dotnet", "Coaching.Web.dll"]
