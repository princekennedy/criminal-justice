package com.shieldops.department

import com.shieldops.common.BadRequestException
import com.shieldops.common.NotFoundException
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

data class DepartmentRequest(
	@field:NotBlank @field:Size(max = 150) val name: String,
	@field:NotBlank @field:Size(max = 50) val code: String,
	val description: String? = null,
	val phone: String? = null,
	val email: String? = null,
	val active: Boolean = true,
)

data class DepartmentUpdateRequest(
	val name: String? = null,
	val code: String? = null,
	val description: String? = null,
	val phone: String? = null,
	val email: String? = null,
	val active: Boolean? = null,
)

data class DepartmentResponse(
	val id: Long,
	val name: String,
	val code: String,
	val description: String?,
	val phone: String?,
	val email: String?,
	val active: Boolean,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: Department) = DepartmentResponse(
			id = e.id!!, name = e.name, code = e.code, description = e.description,
			phone = e.phone, email = e.email, active = e.active, createdAt = e.createdAt,
		)
	}
}

@Service
class DepartmentService(private val repository: DepartmentRepository) {

	@Transactional(readOnly = true)
	fun list(pageable: Pageable): Page<DepartmentResponse> =
		repository.findAll(pageable).map { DepartmentResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): DepartmentResponse = DepartmentResponse.of(find(id))

	@Transactional
	fun create(@Valid request: DepartmentRequest): DepartmentResponse {
		if (repository.existsByName(request.name)) {
			throw BadRequestException("Department name '${request.name}' already exists")
		}
		if (repository.existsByCode(request.code)) {
			throw BadRequestException("Department code '${request.code}' already exists")
		}
		val entity = Department().apply {
			name = request.name
			code = request.code
			description = request.description
			phone = request.phone
			email = request.email
			active = request.active
		}
		return DepartmentResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: DepartmentUpdateRequest): DepartmentResponse {
		val entity = find(id)
		request.name?.let {
			if (repository.existsByName(it) && it != entity.name) {
				throw BadRequestException("Department name '$it' already exists")
			}
			entity.name = it
		}
		request.code?.let {
			if (repository.existsByCode(it) && it != entity.code) {
				throw BadRequestException("Department code '$it' already exists")
			}
			entity.code = it
		}
		request.description?.let { entity.description = it }
		request.phone?.let { entity.phone = it }
		request.email?.let { entity.email = it }
		request.active?.let { entity.active = it }
		return DepartmentResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		val entity = find(id)
		entity.deletedAt = Instant.now()
		repository.save(entity)
	}

	private fun find(id: Long): Department =
		repository.findById(id).orElseThrow { NotFoundException("Department $id not found") }
}
