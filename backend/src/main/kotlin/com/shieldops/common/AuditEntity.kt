package com.shieldops.common

import com.shieldops.user.User
import jakarta.persistence.Column
import jakarta.persistence.EntityListeners
import jakarta.persistence.FetchType
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.MappedSuperclass
import java.time.Instant

@MappedSuperclass
@EntityListeners(AuditEntityListener::class)
abstract class AuditEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	var id: Long? = null

	@Column(name = "created_at", nullable = false, updatable = false)
	var createdAt: Instant = Instant.now()

	@Column(name = "updated_at", nullable = false)
	var updatedAt: Instant = Instant.now()

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "created_by")
	var createdBy: User? = null

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "updated_by")
	var updatedBy: User? = null

	@Column(name = "deleted_at")
	var deletedAt: Instant? = null

	val isDeleted: Boolean get() = deletedAt != null
}
