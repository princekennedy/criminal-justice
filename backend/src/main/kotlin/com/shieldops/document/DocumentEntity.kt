package com.shieldops.document

import com.shieldops.common.AuditEntity
import com.shieldops.user.User
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository

@Entity
@Table(name = "documents")
@SQLRestriction("deleted_at IS NULL")
class DocumentEntity : AuditEntity() {

	@Column(name = "entity_type", nullable = false, length = 50)
	var entityType: String = ""

	@Column(name = "entity_id", nullable = false)
	var entityId: Long = 0

	@Column(name = "file_name", nullable = false, length = 500)
	var fileName: String = ""

	@Column(name = "content_type", length = 255)
	var contentType: String? = null

	@Column(name = "size_bytes")
	var sizeBytes: Long? = null

	@Column(name = "minio_bucket", nullable = false, length = 100)
	var minioBucket: String = ""

	@Column(name = "minio_key", nullable = false, length = 1000)
	var minioKey: String = ""

	@Column(length = 128)
	var checksum: String? = null

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "uploaded_by")
	var uploadedBy: User? = null
}

interface DocumentRepository : JpaRepository<DocumentEntity, Long> {
	fun findByEntityTypeAndEntityId(entityType: String, entityId: Long): List<DocumentEntity>
}
