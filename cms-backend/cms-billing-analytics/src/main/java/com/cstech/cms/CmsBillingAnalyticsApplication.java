package com.cstech.cms;

import jakarta.annotation.PostConstruct;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.TimeZone;

@SpringBootApplication
@EnableScheduling
@EntityScan(basePackages = {"com.cstech.cms.entity", "com.cstech.cms.payment.entity"})
@EnableJpaRepositories(basePackages = {"com.cstech.cms.repository"})
public class CmsBillingAnalyticsApplication {

	public static void main(String[] args) {
		SpringApplication.run(CmsBillingAnalyticsApplication.class, args);
	}

	@PostConstruct
	public void init() {
		TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
	}

}
