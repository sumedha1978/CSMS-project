package com.cstech.cms.config;

import com.cstech.cms.dashboardWebsocket.DashboardAuthInterceptor;
import com.cstech.cms.dashboardWebsocket.DashboardWebSocketHandler;
import com.cstech.cms.ocpp.websocket.OcppAuthInterceptor;
import com.cstech.cms.ocpp.websocket.OcppWebSocketHandler;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final OcppWebSocketHandler handler;
    private final OcppAuthInterceptor interceptor;
    private final DashboardWebSocketHandler dashboardHandler;
    private final DashboardAuthInterceptor dashboardAuthInterceptor;

    public WebSocketConfig(
            OcppWebSocketHandler handler,
            OcppAuthInterceptor interceptor,
            DashboardWebSocketHandler dashboardHandler,
            DashboardAuthInterceptor dashboardAuthInterceptor) {
        this.handler=handler;
        this.interceptor=interceptor;
        this.dashboardHandler = dashboardHandler;
        this.dashboardAuthInterceptor = dashboardAuthInterceptor;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(handler, "/ws/ocpp/{chargerId}")
                .addInterceptors(interceptor)
                .setAllowedOrigins("*");

        registry.addHandler(dashboardHandler, "/ws/dashboard")
                .addInterceptors(dashboardAuthInterceptor)
                .setAllowedOrigins("*");
    }

}

