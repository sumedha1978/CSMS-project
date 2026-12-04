package com.cstech.cms.config;

import com.cstech.cms.websocket.BillingAuthInterceptor;
import com.cstech.cms.websocket.BillingWebSocketHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
@RequiredArgsConstructor
public class BillingWebSocketConfig implements WebSocketConfigurer {

    private final BillingWebSocketHandler billingWebSocketHandler;
    private final BillingAuthInterceptor billingAuthInterceptor;

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(billingWebSocketHandler, "/ws/billing-intelligence", "/ws/revenue-intelligence")
                .addInterceptors(billingAuthInterceptor)
                .setAllowedOrigins("*");
    }
}
