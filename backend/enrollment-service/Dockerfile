# syntax=docker/dockerfile:1

FROM eclipse-temurin:23-jdk-noble AS builder
WORKDIR /build

COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw

COPY src/ src/
RUN ./mvnw -B -DskipTests package

FROM eclipse-temurin:23-jre-noble AS runtime
WORKDIR /app

RUN groupadd --system --gid 1001 learnora \
    && useradd --system --uid 1001 --gid learnora --no-create-home learnora

COPY --from=builder --chown=learnora:learnora /build/target/enrollment-service-*.jar /app/app.jar

ENV JAVA_TOOL_OPTIONS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=55.0 -XX:InitialRAMPercentage=30.0 -XX:MaxMetaspaceSize=110m -XX:ReservedCodeCacheSize=48m -Xss512k -XX:+UseSerialGC -Djava.security.egd=file:/dev/urandom" \
    SERVER_TOMCAT_THREADS_MAX="20" \
    SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE="3" \
    SPRING_DATASOURCE_HIKARI_MINIMUM_IDLE="1"

USER 1001:1001
EXPOSE 8082

ENTRYPOINT ["sh", "-c", "export SERVER_PORT=\"${PORT:-${SERVER_PORT:-8082}}\"; exec java -jar /app/app.jar"]
