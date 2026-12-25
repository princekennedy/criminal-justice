package com.shieldops.evidence

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository

@Entity
@Table(name = "evidence_items")
@SQLRestriction("deleted_at IS NULL")
class EvidenceItemEntity : AuditEntity() {

	@Column(name = "ref_number", length = 30)
	var refNumber: String? = null

	@Column(name = "case_id", nullable = false)
	var caseId: Long = 0

	@Column(nullable = false)
	var description: String = ""

	@Column(name = "storage_bin", length = 100)
	var storageBin: String? = null

	@Column(length = 50)
	var status: String? = null
}

interface EvidenceItemRepository : JpaRepository<EvidenceItemEntity, Long> {
	fun findByCaseId(caseId: Long): List<EvidenceItemEntity>
}
