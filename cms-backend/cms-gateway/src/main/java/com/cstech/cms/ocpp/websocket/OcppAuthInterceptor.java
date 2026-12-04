package com.cstech.cms.ocpp.websocket;

import com.cstech.cms.grpc.ChargerAuthServiceGrpc;
import com.cstech.cms.grpc.VerifyChargerRequest;
import com.cstech.cms.grpc.VerifyChargerResponse;
import lombok.extern.slf4j.Slf4j;
import net.devh.boot.grpc.client.inject.GrpcClient;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Component
@Slf4j
public class OcppAuthInterceptor implements HandshakeInterceptor {

    @GrpcClient("cms-core")
    private ChargerAuthServiceGrpc.ChargerAuthServiceBlockingStub chargerAuthServiceStub;

    @Override
    public boolean beforeHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Map<String, Object> attributes
    ) {
        String path = request.getURI().getPath();
        String chargerId = path.split("/")[3];

        // Read token from query param
        String token = UriComponentsBuilder
                .fromUri(request.getURI())
                .build()
                .getQueryParams()
                .getFirst("token");

        log.info("OCPP HANDSHAKE → chargerId={}, token={}", chargerId, token);

        if (token == null) {
            log.error("❌ Missing charger authToken");
            return false;
        }

        try {
            VerifyChargerRequest gRpcRequest = VerifyChargerRequest.newBuilder()
                    .setChargerId(chargerId)
                    .setAuthToken(token)
                    .build();

            VerifyChargerResponse gRpcResponse = chargerAuthServiceStub.verifyChargerConnection(gRpcRequest);

            if (!gRpcResponse.getAllowed()) {
                log.error("❌ Charger not allowed to connect: {}", gRpcResponse.getStatus());
                return false;
            }

            attributes.put("chargerId", chargerId);
            attributes.put("companyId", gRpcResponse.getCompanyId());
            log.info("✅ Charger authenticated via gRPC: {} | Tenant: {}", chargerId, gRpcResponse.getCompanyId());
            return true;
        } catch (Exception e) {
            log.error("❌ gRPC connection validation failed for chargerId: {}", chargerId, e);
            return false;
        }
    }

    @Override
    public void afterHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Exception exception
    ) {}
}
