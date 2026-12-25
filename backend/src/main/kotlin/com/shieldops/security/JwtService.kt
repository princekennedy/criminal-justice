package com.shieldops.security

import com.nimbusds.jose.jwk.source.ImmutableSecret
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.oauth2.jose.jws.MacAlgorithm
import org.springframework.security.oauth2.jwt.JwsHeader
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.security.oauth2.jwt.JwtClaimsSet
import org.springframework.security.oauth2.jwt.JwtDecoder
import org.springframework.security.oauth2.jwt.JwtEncoder
import org.springframework.security.oauth2.jwt.JwtEncoderParameters
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder
import java.time.Instant
import java.time.temporal.ChronoUnit
import java.util.UUID
import javax.crypto.spec.SecretKeySpec

@Configuration
class JwtService(
	@Value("\${app.jwt.secret}") private val secret: String,
	@Value("\${app.jwt.expiration-minutes}") private val expirationMinutes: Long,
) {

	private val secretKey = SecretKeySpec(secret.toByteArray(), "HmacSHA256")

	@Bean
	fun jwtEncoder(): JwtEncoder =
		NimbusJwtEncoder(ImmutableSecret(secretKey))

	@Bean
	fun jwtDecoder(): JwtDecoder =
		NimbusJwtDecoder.withSecretKey(secretKey).macAlgorithm(MacAlgorithm.HS256).build()

	fun issueToken(username: String, userId: Long, permissions: Set<String>): String {
		val now = Instant.now()
		val claims = JwtClaimsSet.builder()
			.issuer("shieldops")
			.issuedAt(now)
			.expiresAt(now.plus(expirationMinutes, ChronoUnit.MINUTES))
			.id(UUID.randomUUID().toString())
			.subject(username)
			.claim("userId", userId)
			.claim("permissions", permissions.toList())
			.build()

		val parameters = JwtEncoderParameters.from(
			JwsHeader.with(MacAlgorithm.HS256).build(),
			claims,
		)
		return jwtEncoder().encode(parameters).tokenValue
	}

	fun expirationMinutesForDisplay(): Long = expirationMinutes

	fun parse(token: String): Jwt? =
		try {
			jwtDecoder().decode(token)
		} catch (e: Exception) {
			null
		}
}
