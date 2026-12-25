package com.shieldops.dormant

import com.shieldops.common.NotFoundException
import jakarta.validation.constraints.NotBlank
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.time.LocalDate

data class DormantCaseRequest(
	val refNumber: String? = null,
	@field:NotBlank val title: String,
	val daysInactive: Int = 0,
	val lastActivity: LocalDate? = null,
	val missingItem: String? = null,
	val assignedTo: String? = null,
	val severity: String? = null,
)

data class DormantCaseResponse(
	val id: Long,
	val refNumber: String?,
	val title: String,
	val daysInactive: Int,
	val lastActivity: LocalDate?,
	val missingItem: String?,
	val assignedTo: String?,
	val severity: String?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: DormantCaseEntity) = DormantCaseResponse(
			e.id!!, e.refNumber, e.title, e.daysInactive, e.lastActivity,
			e.missingItem, e.assignedTo, e.severity, e.createdAt,
		)
	}
}

@Service
class DormantCaseService(private val repository: DormantCaseRepository) {

	@Transactional(readOnly = true)
	fun list(pageable: Pageable): Page<DormantCaseResponse> =
		repository.findAll(pageable).map { DormantCaseResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): DormantCaseResponse = DormantCaseResponse.of(find(id))

	@Transactional
	fun create(request: DormantCaseRequest): DormantCaseResponse {
		val entity = DormantCaseEntity().apply {
			refNumber = request.refNumber
			title = request.title
			daysInactive = request.daysInactive
			lastActivity = request.lastActivity
			missingItem = request.missingItem
			assignedTo = request.assignedTo
			severity = request.severity
		}
		return DormantCaseResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: DormantCaseRequest): DormantCaseResponse {
		val entity = find(id)
		entity.refNumber = request.refNumber
		entity.title = request.title
		entity.daysInactive = request.daysInactive
		entity.lastActivity = request.lastActivity
		entity.missingItem = request.missingItem
		entity.assignedTo = request.assignedTo
		entity.severity = request.severity
		return DormantCaseResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		find(id).apply { deletedAt = Instant.now() }.also { repository.save(it) }
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Dormant case $id not found") }
}
