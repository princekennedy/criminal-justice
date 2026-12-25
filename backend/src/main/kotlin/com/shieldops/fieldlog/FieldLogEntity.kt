package com.shieldops.fieldlog

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository
import java.time.Instant

@Entity
@Table(name = "field_logs")
@SQLRestriction("deleted_at IS NULL")
class FieldLogEntity : AuditEntity() {

	@Column(name = "officer_name", nullable = false, length = 200)
	var officerName: String = ""

	@Column(nullable = false, length = 500)
	var location: String = ""

	@Column(nullable = false)
	var latitude: Double = 0.0

	@Column(nullable = false)
	var longitude: Double = 0.0

	@Column(name = "checked_at", nullable = false)
	var checkedAt: Instant = Instant.now()
}

interface FieldLogRepository : JpaRepository<FieldLogEntity, Long>
