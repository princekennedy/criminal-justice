package com.shieldops.audit

import com.shieldops.common.NotFoundException
import jakarta.validation.constraints.NotBlank
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

data class AuditLogRequest(
	@field:NotBlank val action: String,
	val target: String? = null,
	val recordedBy: String? = null,
	val approvedBy: String? = null,
	val deletedBy: String? = null,
	val source: String? = null,
	val logTime: Instant? = null,
)

data class AuditLogResponse(
	val id: Long,
	val action: String,
	val target: String?,
	val recordedBy: String?,
	val approvedBy: String?,
	val deletedBy: String?,
	val source: String?,
	val logTime: Instant?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: AuditLogEntity) = AuditLogResponse(
			e.id!!, e.action, e.target, e.recordedBy, e.approvedBy,
			e.deletedBy, e.source, e.logTime ?: e.createdAt, e.createdAt,
		)
	}
}

@Service
class AuditLogService(private val repository: AuditLogRepository) {

	@Transactional(readOnly = true)
	fun list(pageable: Pageable): Page<AuditLogResponse> =
		repository.findAll(pageable).map { AuditLogResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): AuditLogResponse = AuditLogResponse.of(find(id))

	@Transactional
	fun create(request: AuditLogRequest): AuditLogResponse {
		val entity = AuditLogEntity().apply {
			action = request.action
			target = request.target
			recordedBy = request.recordedBy
			approvedBy = request.approvedBy
			deletedBy = request.deletedBy
			source = request.source
			logTime = request.logTime
		}
		return AuditLogResponse.of(repository.save(entity))
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Audit log $id not found") }
}
