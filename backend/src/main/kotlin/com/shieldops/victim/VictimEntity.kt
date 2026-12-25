package com.shieldops.victim

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository
import java.time.Instant
import java.util.Optional

enum class PersonRole { VICTIM, WITNESS }

@Entity
@Table(name = "victims")
@SQLRestriction("deleted_at IS NULL")
class VictimEntity : AuditEntity() {

	@Column(name = "ref_number", length = 30)
	var refNumber: String? = null

	@Column(name = "case_id", nullable = false)
	var caseId: Long = 0

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	var role: PersonRole = PersonRole.VICTIM

	@Column(nullable = false, length = 200)
	var name: String = ""

	@Column(name = "id_number", length = 50)
	var idNumber: String? = null

	@Column(name = "next_of_kin", length = 255)
	var nextOfKin: String? = null

	@Column(name = "photo_url", length = 500)
	var photoUrl: String? = null

	@Column
	var statement: String? = null
}

interface VictimRepository : JpaRepository<VictimEntity, Long> {
	fun findByCaseId(caseId: Long): List<VictimEntity>
	fun findByRefNumber(refNumber: String): Optional<VictimEntity>
}
