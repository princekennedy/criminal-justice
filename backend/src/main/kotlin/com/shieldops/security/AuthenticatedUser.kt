package com.shieldops.security

import com.shieldops.user.User
import org.springframework.security.core.GrantedAuthority
import org.springframework.security.core.authority.SimpleGrantedAuthority

/**
 * Authentication principal carried in the SecurityContext after JWT validation.
 * Holds the loaded [User] entity plus its permission authorities.
 */
data class AuthenticatedUser(
	val user: User,
	private val granted: Set<GrantedAuthority>,
) {
	val username: String get() = user.username

	fun authorities(): Collection<GrantedAuthority> = granted

	companion object {
		fun of(user: User): AuthenticatedUser = AuthenticatedUser(
			user = user,
			granted = user.authorities.map { SimpleGrantedAuthority(it) }.toSet(),
		)
	}
}
