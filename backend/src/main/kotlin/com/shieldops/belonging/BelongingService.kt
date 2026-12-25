package com.shieldops.belonging

import com.shieldops.common.BadRequestException
import com.shieldops.common.NotFoundException
import com.shieldops.cases.CaseRepository
import jakarta.validation.constraints.NotBlank
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

data class BelongingRequest(
	val refNumber: String? = null,
	val caseId: Long? = null,
	val suspectName: String? = null,
	@field:NotBlank val item: String,
	val storageBin: String? = null,
	val status: String? = null,
	val returnedAt: Instant? = null,
)

data class BelongingResponse(
	val id: Long,
	val refNumber: String?,
	val caseId: Long,
	val suspectName: String?,
	val item: String,
	val storageBin: String?,
	val status: String?,
	val returnedAt: Instant?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: PersonalBelongingEntity) = BelongingResponse(
			e.id!!, e.refNumber, e.caseId, e.suspectName, e.item, e.storageBin,
			e.status, e.returnedAt, e.createdAt,
		)
	}
}

@Service
class BelongingService(
	private val repository: PersonalBelongingRepository,
	private val caseRepository: CaseRepository,
) {

	@Transactional(readOnly = true)
	fun list(caseId: Long?): List<BelongingResponse> =
		(if (caseId != null) repository.findByCaseId(caseId) else repository.findAll())
			.map { BelongingResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): BelongingResponse = BelongingResponse.of(find(id))

	@Transactional
	fun create(request: BelongingRequest): BelongingResponse {
		validateCase(request.caseId)
		val entity = PersonalBelongingEntity().apply {
			refNumber = request.refNumber
			caseId = request.caseId!!
			suspectName = request.suspectName
			item = request.item
			storageBin = request.storageBin
			status = request.status
			returnedAt = request.returnedAt
		}
		return BelongingResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: BelongingRequest): BelongingResponse {
		val entity = find(id)
		validateCase(request.caseId ?: entity.caseId)
		entity.refNumber = request.refNumber
		request.caseId?.let { entity.caseId = it }
		entity.suspectName = request.suspectName
		entity.item = request.item
		entity.storageBin = request.storageBin
		entity.status = request.status
		entity.returnedAt = request.returnedAt
		return BelongingResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		find(id).apply { deletedAt = Instant.now() }.also { repository.save(it) }
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Belonging $id not found") }

	private fun validateCase(caseId: Long?) {
		if (caseId == null) throw BadRequestException("caseId is required")
		if (!caseRepository.existsById(caseId)) throw NotFoundException("Case $caseId not found")
	}
}
