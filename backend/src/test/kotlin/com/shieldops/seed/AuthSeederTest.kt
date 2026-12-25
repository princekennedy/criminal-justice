package com.shieldops.seed

import com.shieldops.auth.AuthService
import com.shieldops.auth.LoginRequest
import com.shieldops.user.PermissionRepository
import com.shieldops.user.RoleRepository
import com.shieldops.user.UserRepository
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.DefaultApplicationArguments
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest
class AuthSeederTest {

	@Autowired lateinit var authSeeder: AuthSeeder
	@Autowired lateinit var userRepository: UserRepository
	@Autowired lateinit var roleRepository: RoleRepository
	@Autowired lateinit var permissionRepository: PermissionRepository
	@Autowired lateinit var authService: AuthService

	@Test
	fun `seeds super admin roles and permissions from json and is idempotent`() {
		assertThat(permissionRepository.count()).isEqualTo(50)
		assertThat(roleRepository.count()).isEqualTo(4)

		val superAdmin = roleRepository.findByCode("SUPER_ADMIN").orElseThrow()
		assertThat(superAdmin.permissions.map { it.code }).containsExactlyInAnyOrderElementsOf(
			permissionRepository.findAll().map { it.code }
		)

		val admin = userRepository.findByUsername("admin").orElseThrow()
		assertThat(admin.roles.map { it.code }).containsExactly("SUPER_ADMIN")
		assertThat(admin.authorities).containsExactlyInAnyOrderElementsOf(
			permissionRepository.findAll().map { it.code }
		)
		assertThat(authService.login(LoginRequest("admin@shieldops.gov", "admin123")).user.email).isEqualTo("admin@shieldops.gov")

		val emptyArgs = DefaultApplicationArguments()
		authSeeder.run(emptyArgs)
		authSeeder.run(emptyArgs)

		assertThat(permissionRepository.count()).isEqualTo(50)
		assertThat(roleRepository.count()).isEqualTo(4)
		assertThat(userRepository.count()).isEqualTo(1)
	}
}
