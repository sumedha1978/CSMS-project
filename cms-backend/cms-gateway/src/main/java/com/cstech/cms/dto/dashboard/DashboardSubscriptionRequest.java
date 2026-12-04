package com.cstech.cms.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSubscriptionRequest {

    public enum Action {
        SUBSCRIBE,
        UNSUBSCRIBE
    }

    private Action action;
    private List<String> topics;
}
