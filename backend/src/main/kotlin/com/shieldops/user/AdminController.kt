package com.shieldops.user

import jakarta.validation.Valid
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.web.PageableDefault
import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('admin:users')")
class AdminController(
	private val userService: UserService,
) {

	@GetMapping("/users")
	fun listUsers(@PageableDefault(size = 20, sort = ["username"]) pageable: Pageable): Page<UserAdminResponse> =
		userService.listUsers(pageable).map { UserAdminResponse.of(it) }

	@GetMapping("/users/{id}")
	fun getUser(@PathVariable id: Long): UserAdminResponse =
		UserAdminResponse.of(userService.getUser(id))

	@PostMapping("/users")
	@ResponseStatus(HttpStatus.CREATED)
	fun createUser(@Valid @RequestBody request: UserRequest): UserAdminResponse =
		UserAdminResponse.of(userService.createUser(request))

	@PutMapping("/users/{id}")
	fun updateUser(@PathVariable id: Long, @Valid @RequestBody request: UserUpdateRequest): UserAdminResponse =
		UserAdminResponse.of(userService.updateUser(id, request))

	@DeleteMapping("/users/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	fun deleteUser(@PathVariable id: Long) = userService.deleteUser(id)

	@PutMapping("/users/{id}/roles")
	fun assignRoles(@PathVariable id: Long, @RequestBody roleIds: List<Long>): UserAdminResponse =
		UserAdminResponse.of(userService.assignRoles(id, roleIds))

	@GetMapping("/roles")
	fun listRoles(): List<RoleResponse> = userService.listRoles().map { RoleResponse.of(it) }

	@PostMapping("/roles")
	@ResponseStatus(HttpStatus.CREATED)
	fun createRole(@Valid @RequestBody request: RoleRequest): RoleResponse =
		RoleResponse.of(userService.createRole(request))

	@PutMapping("/roles/{id}")
	fun updateRole(@PathVariable id: Long, @Valid @RequestBody request: RoleUpdateRequest): RoleResponse =
		RoleResponse.of(userService.updateRole(id, request))

	@GetMapping("/permissions")
	fun listPermissions(): List<PermissionResponse> =
		userService.listPermissions().map { PermissionResponse.of(it) }
}
