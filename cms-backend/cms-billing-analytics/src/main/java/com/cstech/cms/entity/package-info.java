@org.hibernate.annotations.FilterDefs({
    @org.hibernate.annotations.FilterDef(name = "tenantFilter", parameters = @org.hibernate.annotations.ParamDef(name = "tenantId", type = Long.class)),
    @org.hibernate.annotations.FilterDef(name = "siteFilter", parameters = @org.hibernate.annotations.ParamDef(name = "siteId", type = Long.class))
})
package com.cstech.cms.entity;
