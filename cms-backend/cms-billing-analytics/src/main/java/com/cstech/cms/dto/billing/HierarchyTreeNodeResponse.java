package com.cstech.cms.dto.billing;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Hierarchy Tree Node representing Location, Site, Charger, or Connector")
public class HierarchyTreeNodeResponse {

    @Schema(description = "Unique node identifier", example = "loc_Pune")
    private String id;

    @Schema(description = "Display name", example = "Pune")
    private String name;

    @Schema(description = "Level type (LOCATION, SITE, CHARGER, CONNECTOR)", example = "SITE")
    private String level;

//    @Schema(description = "Raw entity ID (Long or String)", example = "101")
//    private Object entityId;

    @Schema(description = "Parent node identifier", example = "loc_Pune")
    private String parentId;

    @Builder.Default
    @Schema(description = "Child nodes in hierarchy")
    private List<HierarchyTreeNodeResponse> children = new ArrayList<>();
}
