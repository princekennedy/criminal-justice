package com.shieldops.task

import com.shieldops.common.NotFoundException
import com.shieldops.user.UserRepository
import jakarta.validation.constraints.NotBlank
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.time.LocalDate

data class TaskRequest(
	val entityType: String,
	val entityId: Long,
	@field:NotBlank val title: String,
	val description: String? = null,
	val status: TaskStatus = TaskStatus.OPEN,
	val priority: TaskPriority? = null,
	val assignedToId: Long? = null,
	val dueDate: LocalDate? = null,
)

data class TaskResponse(
	val id: Long,
	val entityType: String,
	val entityId: Long,
	val title: String,
	val description: String?,
	val status: TaskStatus,
	val priority: TaskPriority?,
	val assignedTo: String?,
	val dueDate: LocalDate?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: TaskEntity) = TaskResponse(
			e.id!!, e.entityType, e.entityId, e.title, e.description, e.status,
			e.priority, e.assignedTo?.username, e.dueDate, e.createdAt,
		)
	}
}

@Service
class TaskService(
	private val repository: TaskRepository,
	private val userRepository: UserRepository,
) {

	@Transactional(readOnly = true)
	fun list(entityType: String?, entityId: Long?): List<TaskResponse> {
		val tasks = when {
			entityType != null && entityId != null ->
				repository.findByEntityTypeAndEntityId(entityType.uppercase(), entityId)
			else -> repository.findAll()
		}
		return tasks.map { TaskResponse.of(it) }
	}

	@Transactional(readOnly = true)
	fun get(id: Long): TaskResponse = TaskResponse.of(find(id))

	@Transactional
	fun create(request: TaskRequest): TaskResponse {
		val entity = TaskEntity().apply {
			entityType = request.entityType.uppercase()
			entityId = request.entityId
			title = request.title
			description = request.description
			status = request.status
			priority = request.priority
			assignedTo = resolveUser(request.assignedToId)
			dueDate = request.dueDate
		}
		return TaskResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: TaskRequest): TaskResponse {
		val entity = find(id)
		entity.entityType = request.entityType.uppercase()
		entity.entityId = request.entityId
		entity.title = request.title
		entity.description = request.description
		entity.status = request.status
		entity.priority = request.priority
		entity.assignedTo = resolveUser(request.assignedToId)
		entity.dueDate = request.dueDate
		return TaskResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		find(id).apply { deletedAt = Instant.now() }.also { repository.save(it) }
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Task $id not found") }

	private fun resolveUser(id: Long?) =
		id?.let { userRepository.findById(it).orElseThrow { NotFoundException("User $it not found") } }
}
