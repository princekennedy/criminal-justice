package com.shieldops.audit

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository
import java.time.Instant

@Entity
@Table(name = "audit_logs")
@SQLRestriction("deleted_at IS NULL")
class AuditLogEntity : AuditEntity() {

	@Column(nullable = false, length = 150)
	var action: String = ""

	@Column(length = 300)
	var target: String? = null

	@Column(name = "recorded_by", length = 150)
	var recordedBy: String? = null

	@Column(name = "approved_by", length = 150)
	var approvedBy: String? = null

	@Column(name = "deleted_by", length = 150)
	var deletedBy: String? = null

	@Column(length = 150)
	var source: String? = null

	@Column(name = "log_time")
	var logTime: Instant? = null
}

interface AuditLogRepository : JpaRepository<AuditLogEntity, Long>
