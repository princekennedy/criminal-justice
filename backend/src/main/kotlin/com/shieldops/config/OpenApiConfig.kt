package com.shieldops.config

import io.swagger.v3.oas.models.Components
import io.swagger.v3.oas.models.OpenAPI
import io.swagger.v3.oas.models.info.Info
import io.swagger.v3.oas.models.security.SecurityRequirement
import io.swagger.v3.oas.models.security.SecurityScheme
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration
class OpenApiConfig {

	@Bean
	fun openAPI(): OpenAPI = OpenAPI()
		.info(
			Info()
				.title("ShieldOps RMS API")
				.description("REST API for the ShieldOps police / civil / traffic portal")
				.version("1.0.0"),
		)
		.components(
			Components()
				.addSecuritySchemes(
					"bearerAuth",
					SecurityScheme()
						.type(SecurityScheme.Type.HTTP)
						.scheme("bearer")
						.bearerFormat("JWT"),
				),
		)
		.addSecurityItem(SecurityRequirement().addList("bearerAuth"))
}
