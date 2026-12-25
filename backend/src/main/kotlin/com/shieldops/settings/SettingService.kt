package com.shieldops.settings

import com.shieldops.common.BadRequestException
import com.shieldops.common.NotFoundException
import com.shieldops.security.AuthenticatedUser
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

data class SettingResponse(
	val key: String,
	val value: String,
	val description: String?,
	val updatedAt: Instant?,
) {
	companion object {
		fun of(e: Setting) = SettingResponse(
			key = e.key, value = e.value, description = e.description, updatedAt = e.updatedAt,
		)
	}
}

data class SettingUpdateRequest(
	@field:NotBlank val value: String,
	val description: String? = null,
)

@Service
class SettingService(private val repository: SettingRepository) {

	@Transactional(readOnly = true)
	fun list(): List<SettingResponse> =
		repository.findAll().sortedBy { it.key }.map { SettingResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(key: String): SettingResponse = SettingResponse.of(find(key))

	@Transactional
	fun upsert(key: String, @Valid request: SettingUpdateRequest): SettingResponse {
		if (!KEY_PATTERN.matches(key)) {
			throw BadRequestException("Invalid setting key '$key' — expected lowercase dot-separated segments")
		}
		val entity = repository.findById(key).orElseGet { Setting().apply { this.key = key } }
		entity.value = request.value
		request.description?.let { entity.description = it }
		entity.updatedAt = Instant.now()
		entity.updatedBy = currentUser()
		return SettingResponse.of(repository.save(entity))
	}

	private fun find(key: String): Setting =
		repository.findById(key).orElseThrow { NotFoundException("Setting '$key' not found") }

	private fun currentUser() =
		(SecurityContextHolder.getContext().authentication?.principal as? AuthenticatedUser)?.user

	companion object {
		private val KEY_PATTERN = Regex("^[a-z0-9]+(\\.[a-z0-9_]+)*$")
	}
}
