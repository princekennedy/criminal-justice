package com.shieldops.task

import com.shieldops.common.AuditEntity
import com.shieldops.user.User
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.FetchType
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository
import java.time.Instant
import java.time.LocalDate

enum class TaskStatus { OPEN, IN_PROGRESS, DONE }

enum class TaskPriority { LOW, MEDIUM, HIGH, CRITICAL }

@Entity
@Table(name = "tasks")
@SQLRestriction("deleted_at IS NULL")
class TaskEntity : AuditEntity() {

	@Column(name = "entity_type", nullable = false, length = 50)
	var entityType: String = ""

	@Column(name = "entity_id", nullable = false)
	var entityId: Long = 0

	@Column(nullable = false, length = 300)
	var title: String = ""

	@Column
	var description: String? = null

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	var status: TaskStatus = TaskStatus.OPEN

	@Enumerated(EnumType.STRING)
	@Column(length = 20)
	var priority: TaskPriority? = null

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "assigned_to")
	var assignedTo: User? = null

	@Column(name = "due_date")
	var dueDate: LocalDate? = null
}

interface TaskRepository : JpaRepository<TaskEntity, Long> {
	fun findByEntityTypeAndEntityId(entityType: String, entityId: Long): List<TaskEntity>
}
