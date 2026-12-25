package com.shieldops.auth

import com.shieldops.security.AuthenticatedUser
import jakarta.validation.Valid
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/auth")
class AuthController(
	private val authService: AuthService,
) {

	@PostMapping("/login")
	fun login(@Valid @RequestBody request: LoginRequest): LoginResponse =
		authService.login(request)

	@GetMapping("/me")
	fun me(@AuthenticationPrincipal principal: AuthenticatedUser): UserResponse =
		UserResponse.of(principal.user)
}
