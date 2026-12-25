package com.shieldops.dormant

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository
import java.time.LocalDate

@Entity
@Table(name = "dormant_cases")
@SQLRestriction("deleted_at IS NULL")
class DormantCaseEntity : AuditEntity() {

	@Column(name = "ref_number", length = 30)
	var refNumber: String? = null

	@Column(nullable = false, length = 300)
	var title: String = ""

	@Column(name = "days_inactive", nullable = false)
	var daysInactive: Int = 0

	@Column(name = "last_activity")
	var lastActivity: LocalDate? = null

	@Column(name = "missing_item")
	var missingItem: String? = null

	@Column(name = "assigned_to", length = 150)
	var assignedTo: String? = null

	@Column(length = 20)
	var severity: String? = null
}

interface DormantCaseRepository : JpaRepository<DormantCaseEntity, Long>
