package com.shieldops.auth

import com.shieldops.common.BadRequestException
import com.shieldops.common.NotFoundException
import com.shieldops.security.JwtService
import com.shieldops.user.User
import com.shieldops.user.UserRepository
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.time.temporal.ChronoUnit

@Service
class AuthService(
	private val userRepository: UserRepository,
	private val passwordEncoder: PasswordEncoder,
	private val jwtService: JwtService,
) {

	@Transactional(readOnly = true)
	fun login(request: LoginRequest): LoginResponse {
		val user = userRepository.findByEmailIgnoreCase(request.email.trim())
			.orElseThrow { BadRequestException("Invalid email or password") }

		if (!user.active) throw BadRequestException("Account is disabled")
		if (!passwordEncoder.matches(request.password, user.passwordHash)) {
			throw BadRequestException("Invalid email or password")
		}

		val token = jwtService.issueToken(user.username, user.id!!, user.authorities)
		val expiresAt = Instant.now().plus(jwtService.expirationMinutesForDisplay(), ChronoUnit.MINUTES)
		return LoginResponse(accessToken = token, expiresAt = expiresAt, user = UserResponse.of(user))
	}

	@Transactional(readOnly = true)
	fun findActiveUser(username: String): User =
		userRepository.findByUsername(username)
			.filter { it.active }
			.orElseThrow { NotFoundException("User not found") }
}
