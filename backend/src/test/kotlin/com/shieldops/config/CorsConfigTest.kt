package com.shieldops.config

import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.http.HttpHeaders
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.header
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

@SpringBootTest(properties = ["app.cors.allowed-origins=http://frontend.example,https://portal.example"])
@AutoConfigureMockMvc
class CorsConfigTest {

	@Autowired
	private lateinit var mockMvc: MockMvc

	@Test
	fun `allows configured frontend origin`() {
		mockMvc.perform(
			options("/api/auth/me")
				.header(HttpHeaders.ORIGIN, "http://frontend.example")
				.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET")
		)
			.andExpect(status().isOk)
			.andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://frontend.example"))
			.andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true"))
	}

	@Test
	fun `rejects unconfigured origin`() {
		mockMvc.perform(
			options("/api/auth/me")
				.header(HttpHeaders.ORIGIN, "http://evil.example")
				.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET")
		)
			.andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN))
	}
}

@SpringBootTest(properties = ["app.cors.allowed-origins=*"])
@AutoConfigureMockMvc
class CorsWildcardConfigTest {

	@Autowired
	private lateinit var mockMvc: MockMvc

	@Test
	fun `reflects any origin when wildcard configured`() {
		mockMvc.perform(
			options("/api/auth/me")
				.header(HttpHeaders.ORIGIN, "https://portal.example")
				.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET")
		)
			.andExpect(status().isOk)
			.andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "https://portal.example"))
			.andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true"))
	}
}
