package com.shieldops.board

import com.shieldops.common.NotFoundException
import jakarta.validation.constraints.NotBlank
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

data class BoardMemberRequest(
	@field:NotBlank val name: String,
	val role: String? = null,
	val approved: Boolean = false,
)

data class BoardMemberResponse(
	val id: Long,
	val name: String,
	val role: String?,
	val approved: Boolean,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: BoardMemberEntity) = BoardMemberResponse(e.id!!, e.name, e.role, e.approved, e.createdAt)
	}
}

@Service
class BoardMemberService(private val repository: BoardMemberRepository) {

	@Transactional(readOnly = true)
	fun list(pageable: Pageable): Page<BoardMemberResponse> =
		repository.findAll(pageable).map { BoardMemberResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): BoardMemberResponse = BoardMemberResponse.of(find(id))

	@Transactional
	fun create(request: BoardMemberRequest): BoardMemberResponse {
		val entity = BoardMemberEntity().apply {
			name = request.name
			role = request.role
			approved = request.approved
		}
		return BoardMemberResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: BoardMemberRequest): BoardMemberResponse {
		val entity = find(id)
		entity.name = request.name
		entity.role = request.role
		entity.approved = request.approved
		return BoardMemberResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		find(id).apply { deletedAt = Instant.now() }.also { repository.save(it) }
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Board member $id not found") }
}
