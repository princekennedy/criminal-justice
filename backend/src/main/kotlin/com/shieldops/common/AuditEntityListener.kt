package com.shieldops.common

import com.shieldops.security.AuthenticatedUser
import jakarta.persistence.PrePersist
import jakarta.persistence.PreRemove
import jakarta.persistence.PreUpdate
import org.springframework.security.core.context.SecurityContextHolder
import java.time.Instant

class AuditEntityListener {

	@PrePersist
	fun onCreate(entity: AuditEntity) {
		val now = Instant.now()
		entity.createdAt = now
		entity.updatedAt = now
		currentUser()?.let {
			entity.createdBy = it
			entity.updatedBy = it
		}
	}

	@PreUpdate
	fun onUpdate(entity: AuditEntity) {
		entity.updatedAt = Instant.now()
		currentUser()?.let { entity.updatedBy = it }
	}

	@PreRemove
	fun onRemove(entity: AuditEntity) {
		// Entities are soft-deleted via deleted_at; this is a safety net.
		entity.deletedAt = entity.deletedAt ?: Instant.now()
	}

	private fun currentUser() =
		(SecurityContextHolder.getContext().authentication?.principal as? AuthenticatedUser)?.user
}
