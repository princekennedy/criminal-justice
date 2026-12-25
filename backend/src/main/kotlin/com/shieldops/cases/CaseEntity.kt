package com.shieldops.cases

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import java.time.Instant
import java.util.Optional
import org.springframework.data.jpa.repository.JpaRepository

@Entity
@Table(name = "cases")
@SQLRestriction("deleted_at IS NULL")
class CaseEntity : AuditEntity() {

	@Column(name = "ref_number", nullable = false, unique = true, length = 30)
	var refNumber: String = ""

	@Column(nullable = false, length = 100)
	var type: String = ""

	@Column(length = 100)
	var source: String? = null

	@Column(name = "arrest_status", length = 150)
	var arrestStatus: String? = null

	@Column(length = 500)
	var location: String? = null

	@Column(name = "appearance_date")
	var appearanceDate: Instant? = null

	@Column(length = 150)
	var prosecutor: String? = null

	@Column(name = "defense_lawyer", length = 150)
	var defenseLawyer: String? = null

	@Column(name = "assigned_team", length = 255)
	var assignedTeam: String? = null

	@Column(length = 150)
	var department: String? = null

	@Column
	var statement: String? = null

	@Column(name = "recorded_by", length = 150)
	var recordedBy: String? = null
}

interface CaseRepository : JpaRepository<CaseEntity, Long> {
	fun findByRefNumber(refNumber: String): Optional<CaseEntity>
}
