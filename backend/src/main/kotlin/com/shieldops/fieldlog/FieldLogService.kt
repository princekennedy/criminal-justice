package com.shieldops.fieldlog

import com.shieldops.common.NotFoundException
import jakarta.validation.constraints.NotBlank
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

data class FieldLogRequest(
	@field:NotBlank val officerName: String,
	@field:NotBlank val location: String,
	val latitude: Double = 0.0,
	val longitude: Double = 0.0,
	val checkedAt: Instant? = null,
)

data class FieldLogResponse(
	val id: Long,
	val officerName: String,
	val location: String,
	val latitude: Double,
	val longitude: Double,
	val checkedAt: Instant,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: FieldLogEntity) = FieldLogResponse(
			e.id!!, e.officerName, e.location, e.latitude, e.longitude,
			e.checkedAt, e.createdAt,
		)
	}
}

@Service
class FieldLogService(private val repository: FieldLogRepository) {

	@Transactional(readOnly = true)
	fun list(pageable: Pageable): Page<FieldLogResponse> =
		repository.findAll(pageable).map { FieldLogResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): FieldLogResponse = FieldLogResponse.of(find(id))

	@Transactional
	fun create(request: FieldLogRequest): FieldLogResponse {
		val entity = FieldLogEntity().apply {
			officerName = request.officerName
			location = request.location
			latitude = request.latitude
			longitude = request.longitude
			checkedAt = request.checkedAt ?: Instant.now()
		}
		return FieldLogResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: FieldLogRequest): FieldLogResponse {
		val entity = find(id)
		entity.officerName = request.officerName
		entity.location = request.location
		entity.latitude = request.latitude
		entity.longitude = request.longitude
		request.checkedAt?.let { entity.checkedAt = it }
		return FieldLogResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		find(id).apply { deletedAt = Instant.now() }.also { repository.save(it) }
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Field log $id not found") }
}
