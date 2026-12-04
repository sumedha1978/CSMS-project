package com.cstech.cms.ocpp.command;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.concurrent.CompletableFuture;

@Getter
@AllArgsConstructor
public class PendingCommand {

    private Long commandId;

    private CompletableFuture<JsonNode> future;
}