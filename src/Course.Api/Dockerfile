# Imagem da API. O contexto do build é a RAIZ do repositório (precisa dos 4 projetos):
#   docker build -f src/Course.Api/Dockerfile .

# ---------- Etapa 1: compilar ----------
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src

# Primeiro só os .csproj: enquanto eles não mudarem, o Docker reaproveita o restore do cache
# e um build depois de mexer só no código fica bem mais rápido.
COPY src/Course.Domain/Course.Domain.csproj                 src/Course.Domain/
COPY src/Course.Application/Course.Application.csproj       src/Course.Application/
COPY src/Course.Infrastructure/Course.Infrastructure.csproj src/Course.Infrastructure/
COPY src/Course.Api/Course.Api.csproj                       src/Course.Api/
RUN dotnet restore src/Course.Api/Course.Api.csproj

COPY src/ src/
RUN dotnet publish src/Course.Api/Course.Api.csproj --configuration Release --no-restore --output /app/publish

# ---------- Etapa 2: rodar ----------
# Só o runtime do ASP.NET (sem SDK): imagem final menor.
FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS runtime

# ffmpeg/ffprobe: conversão dos vídeos das aulas para HLS (VideoProcessingWorker).
# curl: usado pelo healthcheck do docker-compose.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=build /app/publish .

# Pastas que viram volumes no compose. Criadas aqui com o dono certo, porque a API
# não roda como root (usuário "app", $APP_UID, já vem na imagem da Microsoft).
#  - /app/videos: VideoStorage:RootPath ("videos", relativo à pasta da API)
#  - DataProtection-Keys: chaves que assinam o cookie de login. Sem guardar,
#    todo mundo é deslogado sempre que o container é recriado.
RUN mkdir -p /app/videos /home/app/.aspnet/DataProtection-Keys \
    && chown -R $APP_UID /app/videos /home/app/.aspnet

USER $APP_UID

# A imagem já escuta na 8080 (ASPNETCORE_HTTP_PORTS=8080).
EXPOSE 8080
ENTRYPOINT ["dotnet", "Course.Api.dll"]
