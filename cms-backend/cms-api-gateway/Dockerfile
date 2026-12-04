FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S cmsgroup && adduser -S cmsuser -G cmsgroup

COPY target/cms-api-gateway-*.jar app.jar

USER cmsuser

EXPOSE 8080 9464

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java","-XX:+UseContainerSupport","-XX:MaxRAMPercentage=75.0","-jar","app.jar"]

