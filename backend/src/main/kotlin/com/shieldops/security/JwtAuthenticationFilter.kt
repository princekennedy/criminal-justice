package com.shieldops.security

import com.shieldops.user.UserRepository
import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.stereotype.Component
import org.springframework.web.filter.OncePerRequestFilter

@Component
class JwtAuthenticationFilter(
	private val jwtService: JwtService,
	private val userRepository: UserRepository,
) : OncePerRequestFilter() {

	override fun doFilterInternal(
		request: HttpServletRequest,
		response: HttpServletResponse,
		filterChain: FilterChain,
	) {
		val header = request.getHeader("Authorization")
		if (header != null && header.startsWith("Bearer ") && SecurityContextHolder.getContext().authentication == null) {
			val token = header.removePrefix("Bearer ").trim()
			val jwt = jwtService.parse(token)
			val username = jwt?.subject
			if (username != null) {
				userRepository.findByUsername(username)
					.filter { it.active }
					.ifPresent { user ->
						val principal = AuthenticatedUser.of(user)
						val auth = UsernamePasswordAuthenticationToken.authenticated(
							principal,
							null,
							principal.authorities(),
						)
						SecurityContextHolder.getContext().authentication = auth
					}
			}
		}
		filterChain.doFilter(request, response)
	}
}
