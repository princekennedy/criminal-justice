package com.shieldops.victim

import com.shieldops.common.BadRequestException
import com.shieldops.common.NotFoundException
import com.shieldops.cases.CaseRepository
import jakarta.validation.constraints.NotBlank
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

data class VictimRequest(
	val refNumber: String? = null,
	val caseId: Long? = null,
	val role: PersonRole = PersonRole.VICTIM,
	@field:NotBlank val name: String,
	val idNumber: String? = null,
	val nextOfKin: String? = null,
	val photoUrl: String? = null,
	val statement: String? = null,
)

data class VictimResponse(
	val id: Long,
	val refNumber: String?,
	val caseId: Long,
	val role: PersonRole,
	val name: String,
	val idNumber: String?,
	val nextOfKin: String?,
	val photoUrl: String?,
	val statement: String?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: VictimEntity) = VictimResponse(
			id = e.id!!, refNumber = e.refNumber, caseId = e.caseId, role = e.role, name = e.name,
			idNumber = e.idNumber, nextOfKin = e.nextOfKin, photoUrl = e.photoUrl,
			statement = e.statement, createdAt = e.createdAt,
		)
	}
}

@Service
class VictimService(
	private val repository: VictimRepository,
	private val caseRepository: CaseRepository,
) {

	@Transactional(readOnly = true)
	fun list(caseId: Long?): List<VictimResponse> {
		val victims = if (caseId != null) repository.findByCaseId(caseId) else repository.findAll()
		return victims.map { VictimResponse.of(it) }
	}

	@Transactional(readOnly = true)
	fun get(id: Long): VictimResponse = VictimResponse.of(find(id))

	@Transactional
	fun create(request: VictimRequest): VictimResponse {
		validateCase(request.caseId)
		val entity = VictimEntity().apply {
			refNumber = request.refNumber
			caseId = request.caseId!!
			role = request.role
			name = request.name
			idNumber = request.idNumber
			nextOfKin = request.nextOfKin
			photoUrl = request.photoUrl
			statement = request.statement
		}
		return VictimResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: VictimRequest): VictimResponse {
		val entity = find(id)
		validateCase(request.caseId ?: entity.caseId)
		entity.refNumber = request.refNumber
		request.caseId?.let { entity.caseId = it }
		entity.role = request.role
		entity.name = request.name
		entity.idNumber = request.idNumber
		entity.nextOfKin = request.nextOfKin
		entity.photoUrl = request.photoUrl
		entity.statement = request.statement
		return VictimResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		val entity = find(id)
		entity.deletedAt = Instant.now()
		repository.save(entity)
	}

	private fun find(id: Long): VictimEntity =
		repository.findById(id).orElseThrow { NotFoundException("Victim/witness $id not found") }

	private fun validateCase(caseId: Long?) {
		if (caseId == null) throw BadRequestException("caseId is required")
		if (!caseRepository.existsById(caseId)) throw NotFoundException("Case $caseId not found")
	}
}
