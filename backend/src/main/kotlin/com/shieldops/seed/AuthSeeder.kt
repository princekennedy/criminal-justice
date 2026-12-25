package com.shieldops.seed

import com.shieldops.user.Permission
import com.shieldops.user.PermissionRepository
import com.shieldops.user.Role
import com.shieldops.user.RoleRepository
import com.shieldops.user.User
import com.shieldops.user.UserRepository
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.core.io.ClassPathResource
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component
import org.springframework.transaction.annotation.Transactional
import tools.jackson.databind.JsonNode
import tools.jackson.databind.ObjectMapper

@Component
class AuthSeeder(
	private val objectMapper: ObjectMapper,
	private val userRepository: UserRepository,
	private val roleRepository: RoleRepository,
	private val permissionRepository: PermissionRepository,
	private val passwordEncoder: PasswordEncoder,
	@Value("\${app.seed.auth.enabled:true}") private val enabled: Boolean,
) : ApplicationRunner {

	@Transactional
	override fun run(args: ApplicationArguments) {
		if (!enabled) return

		val permissionByCode = load("/seed/permissions.json").associate { node ->
			val code = node.string("code")
			val permission = permissionRepository.findByCode(code).orElseGet { Permission().apply { this.code = code } }
			permission.description = node.optionalString("description")
			code to permissionRepository.save(permission)
		}

		val roleByCode = load("/seed/roles.json").associate { node ->
			val code = node.string("code")
			val role = roleRepository.findByCode(code).orElseGet { Role().apply { this.code = code } }
			role.name = node.string("name")
			role.description = node.optionalString("description")
			role.permissions = node.stringList("permissions").map { permCode ->
				permissionByCode[permCode]
					?: throw IllegalStateException("Unknown permission '$permCode' referenced by role '$code'")
			}.toMutableSet()
			code to roleRepository.save(role)
		}

		load("/seed/users.json").forEach { node ->
			val username = node.string("username")
			val email = node.string("email").trim().lowercase()
			val user = userRepository.findByUsername(username).orElseGet {
				User().apply {
					this.username = username
					this.email = email
					passwordHash = node.optionalString("password")?.let { passwordEncoder.encode(it) }
						?: node.optionalString("passwordHash")
						?: throw IllegalStateException("Missing password or passwordHash for user '$username'")
				}
			}
			user.email = email
			user.fullName = node.optionalString("fullName")
			user.badgeId = node.optionalString("badgeId")
			user.unit = node.optionalString("unit")
			user.photoUrl = node.optionalString("photoUrl")
			user.active = node.bool("active")
			user.roles = node.stringList("roles").map { roleCode ->
				roleByCode[roleCode]
					?: throw IllegalStateException("Unknown role '$roleCode' referenced by user '$username'")
			}.toMutableSet()
			userRepository.save(user)
		}
	}

	private fun load(location: String): List<JsonNode> {
		val resource = ClassPathResource(location)
		if (!resource.exists()) throw IllegalStateException("Seed file not found: $location")
		return resource.inputStream.use { stream ->
			val root = objectMapper.readTree(stream)
			if (!root.isArray) throw IllegalStateException("Seed file must contain a JSON array: $location")
			root.toList()
		}
	}

	private fun JsonNode.string(field: String): String =
		optionalString(field)?.takeIf { it.isNotBlank() }
			?: throw IllegalStateException("Missing required field '$field'")

	private fun JsonNode.optionalString(field: String): String? =
		path(field).takeIf { it.isString() }?.asString()

	private fun JsonNode.stringList(field: String): List<String> =
		path(field).values().map { it.asString() }

	private fun JsonNode.bool(field: String, default: Boolean = true): Boolean =
		path(field).takeIf { it.isBoolean() }?.booleanValue() ?: default
}
