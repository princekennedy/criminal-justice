package com.shieldops.belonging

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository
import java.time.Instant

@Entity
@Table(name = "personal_belongings")
@SQLRestriction("deleted_at IS NULL")
class PersonalBelongingEntity : AuditEntity() {

	@Column(name = "ref_number", length = 30)
	var refNumber: String? = null

	@Column(name = "case_id", nullable = false)
	var caseId: Long = 0

	@Column(name = "suspect_name", length = 200)
	var suspectName: String? = null

	@Column(nullable = false)
	var item: String = ""

	@Column(name = "storage_bin", length = 100)
	var storageBin: String? = null

	@Column(length = 50)
	var status: String? = null

	@Column(name = "returned_at")
	var returnedAt: Instant? = null
}

interface PersonalBelongingRepository : JpaRepository<PersonalBelongingEntity, Long> {
	fun findByCaseId(caseId: Long): List<PersonalBelongingEntity>
}
