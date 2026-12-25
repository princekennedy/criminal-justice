package com.shieldops.auth

import com.shieldops.user.User
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import java.time.Instant

data class LoginRequest(
	@field:NotBlank @field:Email val email: String,
	@field:NotBlank val password: String,
)

data class UserResponse(
	val id: Long,
	val username: String,
	val email: String,
	val fullName: String?,
	val badgeId: String?,
	val unit: String?,
	val photoUrl: String?,
	val departmentId: Long?,
	val departmentName: String?,
	val roles: List<String>,
	val permissions: List<String>,
) {
	companion object {
		fun of(user: User) = UserResponse(
			id = user.id!!,
			username = user.username,
			email = user.email,
			fullName = user.fullName,
			badgeId = user.badgeId,
			unit = user.unit,
			photoUrl = user.photoUrl,
			departmentId = user.department?.id,
			departmentName = user.department?.name,
			roles = user.roles.map { it.name },
			permissions = user.authorities.sorted(),
		)
	}
}

data class LoginResponse(
	val accessToken: String,
	val tokenType: String = "Bearer",
	val expiresAt: Instant,
	val user: UserResponse,
)
