package com.shieldops.civil

import com.shieldops.common.NotFoundException
import jakarta.validation.constraints.NotBlank
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.time.Year
import kotlin.random.Random

data class CivilCaseRequest(
	val refNumber: String? = null,
	@field:NotBlank val category: String,
	@field:NotBlank val title: String,
	val parties: String? = null,
	val registrar: String? = null,
	val status: String? = null,
	val details: String? = null,
)

data class CivilCaseResponse(
	val id: Long,
	val refNumber: String,
	val category: String,
	val title: String,
	val parties: String?,
	val registrar: String?,
	val status: String?,
	val details: String?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: CivilCaseEntity) = CivilCaseResponse(
			e.id!!, e.refNumber, e.category, e.title, e.parties, e.registrar,
			e.status, e.details, e.createdAt,
		)
	}
}

@Service
class CivilCaseService(private val repository: CivilCaseRepository) {

	@Transactional(readOnly = true)
	fun list(pageable: Pageable): Page<CivilCaseResponse> =
		repository.findAll(pageable).map { CivilCaseResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): CivilCaseResponse = CivilCaseResponse.of(find(id))

	@Transactional
	fun create(request: CivilCaseRequest): CivilCaseResponse {
		val entity = CivilCaseEntity().apply {
			refNumber = request.refNumber?.takeIf { it.isNotBlank() }
				?: "CV-${Year.now().value}-${(100..999).let { Random.nextInt(it.first, it.last + 1) }}"
			category = request.category
			title = request.title
			parties = request.parties
			registrar = request.registrar
			status = request.status
			details = request.details
		}
		return CivilCaseResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: CivilCaseRequest): CivilCaseResponse {
		val entity = find(id)
		request.refNumber?.takeIf { it.isNotBlank() }?.let { entity.refNumber = it }
		entity.category = request.category
		entity.title = request.title
		entity.parties = request.parties
		entity.registrar = request.registrar
		entity.status = request.status
		entity.details = request.details
		return CivilCaseResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		find(id).apply { deletedAt = Instant.now() }.also { repository.save(it) }
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Civil case $id not found") }
}
