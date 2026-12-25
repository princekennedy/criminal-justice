package com.shieldops.user

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.JpaSpecificationExecutor
import java.util.Optional

interface UserRepository : JpaRepository<User, Long>, JpaSpecificationExecutor<User> {
	fun findByUsername(username: String): Optional<User>
	fun findByEmailIgnoreCase(email: String): Optional<User>
	fun existsByUsername(username: String): Boolean
	fun existsByEmailIgnoreCase(email: String): Boolean
}

interface RoleRepository : JpaRepository<Role, Long> {
	fun findByCode(code: String): Optional<Role>
}

interface PermissionRepository : JpaRepository<Permission, Long> {
	fun findByCode(code: String): Optional<Permission>
}
