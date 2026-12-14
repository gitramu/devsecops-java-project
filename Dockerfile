
FROM eclipse-temurin:17-jre

WORKDIR /app

# Install security updates while building as root.
USER root

RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Create a dedicated non-root application user.
RUN groupadd -r appgroup && useradd -r -g appgroup appuser

COPY --chown=appuser:appgroup target/employee-management-1.0.0.jar app.jar

USER appuser

EXPOSE 8081

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8081/api/employees || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]
