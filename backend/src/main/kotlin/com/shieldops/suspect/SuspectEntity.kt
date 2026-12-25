package com.shieldops.suspect

import com.shieldops.common.AuditEntity
import jakarta.persistence.CascadeType
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.OneToMany
import jakarta.persistence.Table
import org.hibernate.annotations.JdbcTypeCode
import org.hibernate.annotations.SQLRestriction
import org.hibernate.type.SqlTypes
import org.springframework.data.jpa.repository.JpaRepository
import java.time.LocalDate
import java.util.Optional

@Entity
@Table(name = "suspects")
@SQLRestriction("deleted_at IS NULL")
class SuspectEntity : AuditEntity() {

	@Column(name = "ref_number", length = 30)
	var refNumber: String? = null

	@Column(name = "case_id", nullable = false)
	var caseId: Long = 0

	@Column(nullable = false, length = 200)
	var name: String = ""

	@Column(name = "id_number", length = 50)
	var idNumber: String? = null

	@Column(length = 10)
	var dob: LocalDate? = null

	@Column(name = "next_of_kin", length = 255)
	var nextOfKin: String? = null

	@Column(name = "photo_url", length = 500)
	var photoUrl: String? = null

	@JdbcTypeCode(SqlTypes.JSON)
	@Column
	var biometrics: Map<String, Any?>? = null

	@OneToMany(mappedBy = "suspect", cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.LAZY)
	var priorArrests: MutableList<PriorArrestEntity> = mutableListOf()
}

@Entity
@Table(name = "suspect_prior_arrests")
@SQLRestriction("deleted_at IS NULL")
class PriorArrestEntity : AuditEntity() {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "suspect_id", nullable = false)
	var suspect: SuspectEntity? = null

	@Column(name = "arrest_date")
	var arrestDate: LocalDate? = null

	@Column(length = 255)
	var charge: String? = null

	@Column(length = 255)
	var outcome: String? = null
}

interface SuspectRepository : JpaRepository<SuspectEntity, Long> {
	fun findByCaseId(caseId: Long): List<SuspectEntity>
	fun findByRefNumber(refNumber: String): Optional<SuspectEntity>
}
