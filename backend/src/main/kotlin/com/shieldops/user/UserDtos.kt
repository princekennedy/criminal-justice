package com.shieldops.user

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class UserRequest(
	@field:NotBlank @field:Size(max = 100) val username: String,
	@field:NotBlank @field:Email @field:Size(max = 255) val email: String,
	val password: String? = null,
	val fullName: String? = null,
	val badgeId: String? = null,
	val unit: String? = null,
	val photoUrl: String? = null,
	val departmentId: Long? = null,
	val active: Boolean = true,
	val roleIds: List<Long> = emptyList(),
)

data class UserUpdateRequest(
	@field:Email @field:Size(max = 255) val email: String? = null,
	val fullName: String? = null,
	val badgeId: String? = null,
	val unit: String? = null,
	val photoUrl: String? = null,
	val departmentId: Long? = null,
	val active: Boolean? = null,
	val roleIds: List<Long>? = null,
)

data class RoleRequest(
	@field:NotBlank val code: String,
	@field:NotBlank val name: String,
	val description: String? = null,
	val permissionIds: List<Long> = emptyList(),
)

data class RoleUpdateRequest(
	val name: String? = null,
	val description: String? = null,
	val permissionIds: List<Long>? = null,
)

data class UserAdminResponse(
	val id: Long,
	val username: String,
	val email: String,
	val fullName: String?,
	val badgeId: String?,
	val unit: String?,
	val photoUrl: String?,
	val departmentId: Long?,
	val departmentName: String?,
	val active: Boolean,
	val roles: List<RoleResponse>,
	val createdAt: java.time.Instant?,
) {
	companion object {
		fun of(user: User) = UserAdminResponse(
			id = user.id!!,
			username = user.username,
			email = user.email,
			fullName = user.fullName,
			badgeId = user.badgeId,
			unit = user.unit,
			photoUrl = user.photoUrl,
			departmentId = user.department?.id,
			departmentName = user.department?.name,
			active = user.active,
			roles = user.roles.map { RoleResponse.of(it) },
			createdAt = user.createdAt,
		)
	}
}

data class UserDirectoryResponse(
	val id: Long,
	val fullName: String?,
	val badgeId: String?,
	val unit: String?,
	val departmentName: String?,
	val roles: List<String>,
	val active: Boolean,
) {
	companion object {
		fun of(user: User) = UserDirectoryResponse(
			id = user.id!!,
			fullName = user.fullName,
			badgeId = user.badgeId,
			unit = user.unit,
			departmentName = user.department?.name,
			roles = user.roles.map { it.code }.sorted(),
			active = user.active,
		)
	}
}

data class RoleResponse(
	val id: Long,
	val code: String,
	val name: String,
	val description: String?,
	val permissions: List<PermissionResponse>,
) {
	companion object {
		fun of(role: Role) = RoleResponse(
			id = role.id!!,
			code = role.code,
			name = role.name,
			description = role.description,
			permissions = role.permissions.map { PermissionResponse.of(it) },
		)
	}
}

data class PermissionResponse(
	val id: Long,
	val code: String,
	val description: String?,
) {
	companion object {
		fun of(p: Permission) = PermissionResponse(p.id!!, p.code, p.description)
	}
}
