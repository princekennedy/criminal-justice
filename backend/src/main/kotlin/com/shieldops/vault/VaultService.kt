package com.shieldops.vault

import com.shieldops.board.BoardMemberRepository
import com.shieldops.common.BadRequestException
import com.shieldops.common.NotFoundException
import com.shieldops.settings.SettingRepository
import jakarta.validation.constraints.NotBlank
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.time.Year
import kotlin.random.Random

data class VaultRequest(
	val vaultRef: String? = null,
	val originalId: String? = null,
	@field:NotBlank val title: String,
	val sourceModule: String? = null,
	val payload: Map<String, Any?>? = null,
	val deletedByName: String? = null,
	val approvedByName: String? = null,
	val vaultDeletedAt: Instant? = null,
)

data class VaultResponse(
	val id: Long,
	val vaultRef: String,
	val originalId: String?,
	val title: String,
	val sourceModule: String?,
	val payload: Map<String, Any?>?,
	val deletedByName: String?,
	val approvedByName: String?,
	val vaultDeletedAt: Instant?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: CloudVaultEntity) = VaultResponse(
			e.id!!, e.vaultRef, e.originalId, e.title, e.sourceModule, e.payload,
			e.deletedByName, e.approvedByName, e.vaultDeletedAt, e.createdAt,
		)
	}
}

@Service
class VaultService(
	private val repository: CloudVaultRepository,
	private val boardRepository: BoardMemberRepository,
	private val settingRepository: SettingRepository,
) {

	@Transactional(readOnly = true)
	fun list(pageable: Pageable): Page<VaultResponse> =
		repository.findAll(pageable).map { VaultResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): VaultResponse = VaultResponse.of(find(id))

	@Transactional
	fun create(request: VaultRequest): VaultResponse {
		if (request.sourceModule == "Criminal Cases") {
			val minimum = settingRepository.findById("board.min_approvals").orElse(null)
				?.value?.toIntOrNull() ?: 3
			val approvals = boardRepository.findAll().count { it.approved }
			if (approvals < minimum) {
				throw BadRequestException("At least $minimum board member sign-offs are required before vault deletion")
			}
		}
		val entity = CloudVaultEntity().apply {
			vaultRef = request.vaultRef?.takeIf { it.isNotBlank() }
				?: "CVLT-${(100..999).let { Random.nextInt(it.first, it.last + 1) }}"
			originalId = request.originalId
			title = request.title
			sourceModule = request.sourceModule
			payload = request.payload
			deletedByName = request.deletedByName
			approvedByName = request.approvedByName
			vaultDeletedAt = request.vaultDeletedAt
		}
		return VaultResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: VaultRequest): VaultResponse {
		val entity = find(id)
		request.vaultRef?.takeIf { it.isNotBlank() }?.let { entity.vaultRef = it }
		entity.originalId = request.originalId
		entity.title = request.title
		entity.sourceModule = request.sourceModule
		entity.payload = request.payload
		entity.deletedByName = request.deletedByName
		entity.approvedByName = request.approvedByName
		entity.vaultDeletedAt = request.vaultDeletedAt
		return VaultResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		find(id).apply { deletedAt = Instant.now() }.also { repository.save(it) }
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Vault entry $id not found") }
}
