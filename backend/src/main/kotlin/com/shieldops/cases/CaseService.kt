package com.shieldops.cases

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

data class CaseRequest(
	val refNumber: String? = null,
	@field:NotBlank val type: String,
	val source: String? = null,
	val arrestStatus: String? = null,
	val location: String? = null,
	val appearanceDate: Instant? = null,
	val prosecutor: String? = null,
	val defenseLawyer: String? = null,
	val assignedTeam: String? = null,
	val department: String? = null,
	val statement: String? = null,
	val recordedBy: String? = null,
)

data class CaseResponse(
	val id: Long,
	val refNumber: String,
	val type: String,
	val source: String?,
	val arrestStatus: String?,
	val location: String?,
	val appearanceDate: Instant?,
	val prosecutor: String?,
	val defenseLawyer: String?,
	val assignedTeam: String?,
	val department: String?,
	val statement: String?,
	val recordedBy: String?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: CaseEntity) = CaseResponse(
			id = e.id!!, refNumber = e.refNumber, type = e.type, source = e.source,
			arrestStatus = e.arrestStatus, location = e.location, appearanceDate = e.appearanceDate,
			prosecutor = e.prosecutor, defenseLawyer = e.defenseLawyer, assignedTeam = e.assignedTeam,
			department = e.department, statement = e.statement, recordedBy = e.recordedBy,
			createdAt = e.createdAt,
		)
	}
}

@Service
class CaseService(
	private val repository: CaseRepository,
	private val settingRepository: SettingRepository,
) {

	@Transactional(readOnly = true)
	fun list(pageable: Pageable): Page<CaseResponse> =
		repository.findAll(pageable).map { CaseResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): CaseResponse =
		CaseResponse.of(find(id))

	@Transactional
	fun create(request: CaseRequest): CaseResponse {
		val entity = CaseEntity().apply {
			refNumber = request.refNumber?.takeIf { it.isNotBlank() } ?: generateRefNumber()
			type = request.type
			source = request.source
			arrestStatus = request.arrestStatus
			location = request.location
			appearanceDate = request.appearanceDate
			prosecutor = request.prosecutor
			defenseLawyer = request.defenseLawyer
			assignedTeam = request.assignedTeam
			department = request.department
			statement = request.statement
			recordedBy = request.recordedBy
		}
		return CaseResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: CaseRequest): CaseResponse {
		val entity = find(id)
		request.refNumber?.takeIf { it.isNotBlank() }?.let { entity.refNumber = it }
		entity.type = request.type
		entity.source = request.source
		entity.arrestStatus = request.arrestStatus
		entity.location = request.location
		entity.appearanceDate = request.appearanceDate
		entity.prosecutor = request.prosecutor
		entity.defenseLawyer = request.defenseLawyer
		entity.assignedTeam = request.assignedTeam
		entity.department = request.department
		entity.statement = request.statement
		entity.recordedBy = request.recordedBy
		return CaseResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		val entity = find(id)
		entity.deletedAt = Instant.now()
		repository.save(entity)
	}

	private fun find(id: Long): CaseEntity =
		repository.findById(id).orElseThrow { NotFoundException("Case $id not found") }

	private fun generateRefNumber(): String {
		val prefix = settingRepository.findById("cases.ref_prefix").orElse(null)?.value
			?.trim()?.takeIf { it.isNotEmpty() } ?: "CR"
		return "$prefix-${Year.now().value}-${(1000..9999).let { Random.nextInt(it.first, it.last + 1) }}"
	}
}
