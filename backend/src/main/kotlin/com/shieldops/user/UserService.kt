package com.shieldops.user

import com.shieldops.common.BadRequestException
import com.shieldops.common.NotFoundException
import com.shieldops.department.Department
import com.shieldops.department.DepartmentRepository
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class UserService(
	private val userRepository: UserRepository,
	private val roleRepository: RoleRepository,
	private val permissionRepository: PermissionRepository,
	private val departmentRepository: DepartmentRepository,
	private val passwordEncoder: PasswordEncoder,
) {

	@Transactional(readOnly = true)
	fun listUsers(pageable: Pageable): Page<User> = userRepository.findAll(pageable)

	@Transactional(readOnly = true)
	fun directory(): List<UserDirectoryResponse> =
		userRepository.findAll()
			.filter { user -> user.roles.any { it.code == "OFFICER" || it.code == "DETECTIVE" } }
			.map { UserDirectoryResponse.of(it) }

	@Transactional(readOnly = true)
	fun getUser(id: Long): User = userRepository.findById(id)
		.orElseThrow { NotFoundException("User $id not found") }

	@Transactional
	fun createUser(request: UserRequest): User {
		if (userRepository.existsByUsername(request.username)) {
			throw BadRequestException("Username '${request.username}' already exists")
		}
		val normalizedEmail = request.email.trim().lowercase()
		if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
			throw BadRequestException("Email '$normalizedEmail' already exists")
		}
		val user = User().apply {
			username = request.username
			email = normalizedEmail
			passwordHash = passwordEncoder.encode(request.password ?: "") ?: ""
			fullName = request.fullName
			badgeId = request.badgeId
			unit = request.unit
			photoUrl = request.photoUrl
			department = request.departmentId?.let { resolveDepartment(it) }
			active = request.active
		}
		user.roles = resolveRoles(request.roleIds).toMutableSet()
		return userRepository.save(user)
	}

	@Transactional
	fun updateUser(id: Long, request: UserUpdateRequest): User {
		val user = getUser(id)
		request.email?.let { raw ->
			val normalizedEmail = raw.trim().lowercase()
			if (!normalizedEmail.equals(user.email, ignoreCase = true) && userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
				throw BadRequestException("Email '$normalizedEmail' already exists")
			}
			user.email = normalizedEmail
		}
		request.fullName?.let { user.fullName = it }
		request.badgeId?.let { user.badgeId = it }
		request.unit?.let { user.unit = it }
		request.photoUrl?.let { user.photoUrl = it }
		request.departmentId?.let { user.department = resolveDepartment(it) }
		request.active?.let { user.active = it }
		request.roleIds?.let { user.roles = resolveRoles(it).toMutableSet() }
		return userRepository.save(user)
	}

	@Transactional
	fun deleteUser(id: Long) {
		val user = getUser(id)
		user.deletedAt = java.time.Instant.now()
		userRepository.save(user)
	}

	@Transactional
	fun assignRoles(userId: Long, roleIds: List<Long>): User {
		val user = getUser(userId)
		user.roles = resolveRoles(roleIds).toMutableSet()
		return userRepository.save(user)
	}

	@Transactional(readOnly = true)
	fun listRoles(): List<Role> = roleRepository.findAll()

	@Transactional(readOnly = true)
	fun listPermissions(): List<Permission> = permissionRepository.findAll()

	@Transactional
	fun createRole(request: RoleRequest): Role {
		roleRepository.findByCode(request.code).ifPresent {
			throw BadRequestException("Role code '${request.code}' already exists")
		}
		val role = Role().apply {
			code = request.code
			name = request.name
			description = request.description
		}
		role.permissions = resolvePermissions(request.permissionIds).toMutableSet()
		return roleRepository.save(role)
	}

	@Transactional
	fun updateRole(id: Long, request: RoleUpdateRequest): Role {
		val role = roleRepository.findById(id).orElseThrow { NotFoundException("Role $id not found") }
		request.name?.let { role.name = it }
		request.description?.let { role.description = it }
		request.permissionIds?.let { role.permissions = resolvePermissions(it).toMutableSet() }
		return roleRepository.save(role)
	}

	private fun resolveDepartment(id: Long): Department =
		departmentRepository.findById(id).orElseThrow { NotFoundException("Department $id not found") }

	private fun resolveRoles(ids: List<Long>): List<Role> {
		if (ids.isEmpty()) return emptyList()
		val roles = roleRepository.findAllById(ids).toList()
		if (roles.size != ids.size) throw BadRequestException("One or more role ids are invalid")
		return roles
	}

	private fun resolvePermissions(ids: List<Long>): List<Permission> {
		if (ids.isEmpty()) return emptyList()
		val perms = permissionRepository.findAllById(ids).toList()
		if (perms.size != ids.size) throw BadRequestException("One or more permission ids are invalid")
		return perms
	}
}
