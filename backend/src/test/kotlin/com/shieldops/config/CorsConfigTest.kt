package com.shieldops.config

import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertNull
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.web.cors.CorsConfigurationSource

@SpringBootTest(properties = ["app.cors.allowed-origins=http://frontend.example,https://portal.example"])
class CorsConfigTest {

	@Autowired
	private lateinit var corsConfigurationSource: CorsConfigurationSource

	@Test
	fun `allows configured frontend origins and rejects others`() {
		val config = corsConfigurationSource.getCorsConfiguration(MockHttpServletRequest())!!
		assertEquals("http://frontend.example", config.checkOrigin("http://frontend.example"))
		assertEquals("https://portal.example", config.checkOrigin("https://portal.example"))
		assertNull(config.checkOrigin("http://evil.example"))
		assertEquals(true, config.allowCredentials)
	}
}

@SpringBootTest(properties = ["app.cors.allowed-origins=*"])
class CorsWildcardConfigTest {

	@Autowired
	private lateinit var corsConfigurationSource: CorsConfigurationSource

	@Test
	fun `reflects any origin when wildcard configured`() {
		val config = corsConfigurationSource.getCorsConfiguration(MockHttpServletRequest())!!
		assertEquals("https://portal.example", config.checkOrigin("https://portal.example"))
		assertEquals(true, config.allowCredentials)
	}
}
