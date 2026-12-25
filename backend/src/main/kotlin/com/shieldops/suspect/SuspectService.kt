package com.shieldops.suspect

import com.shieldops.common.NotFoundException
import com.shieldops.cases.CaseRepository
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.time.LocalDate

data class PriorArrestRequest(
	val arrestDate: LocalDate? = null,
	val charge: String? = null,
	val outcome: String? = null,
)

data class SuspectRequest(
	val refNumber: String? = null,
	val caseId: Long? = null,
	@field:NotBlank val name: String,
	val idNumber: String? = null,
	val dob: LocalDate? = null,
	val nextOfKin: String? = null,
	val photoUrl: String? = null,
	val biometrics: Map<String, Any?>? = null,
	val priorArrests: List<PriorArrestRequest> = emptyList(),
)

data class PriorArrestResponse(
	val id: Long,
	val arrestDate: LocalDate?,
	val charge: String?,
	val outcome: String?,
)

data class SuspectResponse(
	val id: Long,
	val refNumber: String?,
	val caseId: Long,
	val name: String,
	val idNumber: String?,
	val dob: LocalDate?,
	val nextOfKin: String?,
	val photoUrl: String?,
	val biometrics: Map<String, Any?>?,
	val priorArrests: List<PriorArrestResponse>,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: SuspectEntity) = SuspectResponse(
			id = e.id!!, refNumber = e.refNumber, caseId = e.caseId, name = e.name,
			idNumber = e.idNumber, dob = e.dob, nextOfKin = e.nextOfKin, photoUrl = e.photoUrl,
			biometrics = e.biometrics,
			priorArrests = e.priorArrests.map {
				PriorArrestResponse(it.id!!, it.arrestDate, it.charge, it.outcome)
			},
			createdAt = e.createdAt,
		)
	}
}

@Service
class SuspectService(
	private val repository: SuspectRepository,
	private val caseRepository: CaseRepository,
) {

	@Transactional(readOnly = true)
	fun list(caseId: Long?): List<SuspectResponse> {
		val suspects = if (caseId != null) repository.findByCaseId(caseId) else repository.findAll()
		return suspects.map { SuspectResponse.of(it) }
	}

	@Transactional(readOnly = true)
	fun get(id: Long): SuspectResponse = SuspectResponse.of(find(id))

	@Transactional
	fun create(@Valid request: SuspectRequest): SuspectResponse {
		validateCase(request.caseId)
		val entity = SuspectEntity().apply {
			refNumber = request.refNumber
			caseId = request.caseId!!
			name = request.name
			idNumber = request.idNumber
			dob = request.dob
			nextOfKin = request.nextOfKin
			photoUrl = request.photoUrl
			biometrics = request.biometrics
		}
		entity.priorArrests = request.priorArrests.map { pa ->
			PriorArrestEntity().apply {
				suspect = entity
				arrestDate = pa.arrestDate
				charge = pa.charge
				outcome = pa.outcome
			}
		}.toMutableList()
		return SuspectResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: SuspectRequest): SuspectResponse {
		val entity = find(id)
		validateCase(request.caseId ?: entity.caseId)
		entity.refNumber = request.refNumber
		request.caseId?.let { entity.caseId = it }
		entity.name = request.name
		entity.idNumber = request.idNumber
		entity.dob = request.dob
		entity.nextOfKin = request.nextOfKin
		entity.photoUrl = request.photoUrl
		entity.biometrics = request.biometrics
		entity.priorArrests.clear()
		entity.priorArrests.addAll(
			request.priorArrests.map { pa ->
				PriorArrestEntity().apply {
					suspect = entity
					arrestDate = pa.arrestDate
					charge = pa.charge
					outcome = pa.outcome
				}
			},
		)
		return SuspectResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		val entity = find(id)
		entity.deletedAt = Instant.now()
		repository.save(entity)
	}

	private fun find(id: Long): SuspectEntity =
		repository.findById(id).orElseThrow { NotFoundException("Suspect $id not found") }

	private fun validateCase(caseId: Long?) {
		if (caseId == null) throw com.shieldops.common.BadRequestException("caseId is required")
		if (!caseRepository.existsById(caseId)) throw NotFoundException("Case $caseId not found")
	}
}
