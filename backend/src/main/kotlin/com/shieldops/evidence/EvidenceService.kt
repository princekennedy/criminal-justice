package com.shieldops.evidence

import com.shieldops.common.BadRequestException
import com.shieldops.common.NotFoundException
import com.shieldops.cases.CaseRepository
import jakarta.validation.constraints.NotBlank
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

data class EvidenceRequest(
	val refNumber: String? = null,
	val caseId: Long? = null,
	@field:NotBlank val description: String,
	val storageBin: String? = null,
	val status: String? = null,
)

data class EvidenceResponse(
	val id: Long,
	val refNumber: String?,
	val caseId: Long,
	val description: String,
	val storageBin: String?,
	val status: String?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: EvidenceItemEntity) = EvidenceResponse(
			e.id!!, e.refNumber, e.caseId, e.description, e.storageBin, e.status, e.createdAt,
		)
	}
}

@Service
class EvidenceService(
	private val repository: EvidenceItemRepository,
	private val caseRepository: CaseRepository,
) {

	@Transactional(readOnly = true)
	fun list(caseId: Long?): List<EvidenceResponse> =
		(if (caseId != null) repository.findByCaseId(caseId) else repository.findAll())
			.map { EvidenceResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): EvidenceResponse = EvidenceResponse.of(find(id))

	@Transactional
	fun create(request: EvidenceRequest): EvidenceResponse {
		validateCase(request.caseId)
		val entity = EvidenceItemEntity().apply {
			refNumber = request.refNumber
			caseId = request.caseId!!
			description = request.description
			storageBin = request.storageBin
			status = request.status
		}
		return EvidenceResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: EvidenceRequest): EvidenceResponse {
		val entity = find(id)
		validateCase(request.caseId ?: entity.caseId)
		entity.refNumber = request.refNumber
		request.caseId?.let { entity.caseId = it }
		entity.description = request.description
		entity.storageBin = request.storageBin
		entity.status = request.status
		return EvidenceResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		find(id).apply { deletedAt = Instant.now() }.also { repository.save(it) }
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Evidence item $id not found") }

	private fun validateCase(caseId: Long?) {
		if (caseId == null) throw BadRequestException("caseId is required")
		if (!caseRepository.existsById(caseId)) throw NotFoundException("Case $caseId not found")
	}
}
