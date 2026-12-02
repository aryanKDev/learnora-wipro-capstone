package com.learnora.enrollment.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

/**
 * Configures Spring RestClient with explicit connect/read timeouts for Course Service calls.
 */
@Configuration
public class RestClientConfig {

    @Bean
    public RestClient courseRestClient(
        @Value("${learnora.course-service.base-url:http://localhost:8081}") String courseServiceBaseUrl,
        @Value("${learnora.course-service.connect-timeout-ms:3000}") int connectTimeoutMs,
        @Value("${learnora.course-service.read-timeout-ms:5000}") int readTimeoutMs
    ) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(connectTimeoutMs);
        requestFactory.setReadTimeout(readTimeoutMs);

        return RestClient.builder()
            .baseUrl(courseServiceBaseUrl)
            .requestFactory(requestFactory)
            .build();
    }
}
