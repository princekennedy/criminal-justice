package com.shieldops.civil

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository
import java.util.Optional

@Entity
@Table(name = "civil_cases")
@SQLRestriction("deleted_at IS NULL")
class CivilCaseEntity : AuditEntity() {

	@Column(name = "ref_number", nullable = false, unique = true, length = 30)
	var refNumber: String = ""

	@Column(nullable = false, length = 150)
	var category: String = ""

	@Column(nullable = false, length = 300)
	var title: String = ""

	@Column(length = 500)
	var parties: String? = null

	@Column(length = 150)
	var registrar: String? = null

	@Column(length = 100)
	var status: String? = null

	@Column
	var details: String? = null
}

interface CivilCaseRepository : JpaRepository<CivilCaseEntity, Long> {
	fun findByRefNumber(refNumber: String): Optional<CivilCaseEntity>
}
