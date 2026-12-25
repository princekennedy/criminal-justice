package com.shieldops.traffic

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.JdbcTypeCode
import org.hibernate.annotations.SQLRestriction
import org.hibernate.type.SqlTypes
import org.springframework.data.jpa.repository.JpaRepository
import java.time.Instant
import java.time.LocalDate
import java.util.Optional

@Entity
@Table(name = "traffic_reports")
@SQLRestriction("deleted_at IS NULL")
class TrafficReportEntity : AuditEntity() {

	@Column(name = "ref_number", nullable = false, unique = true, length = 30)
	var refNumber: String = ""

	@Column(name = "report_date")
	var reportDate: LocalDate? = null

	@Column(length = 500)
	var location: String? = null

	@Column(length = 20)
	var plate: String? = null

	@Column(name = "reg_status", length = 100)
	var regStatus: String? = null

	@Column(name = "license_no", length = 50)
	var licenseNo: String? = null

	@Column(name = "license_status", length = 100)
	var licenseStatus: String? = null

	@Column(name = "victim_statement")
	var victimStatement: String? = null

	@Column(name = "fault_statement")
	var faultStatement: String? = null

	@JdbcTypeCode(SqlTypes.JSON)
	@Column(name = "hospital_files")
	var hospitalFiles: List<String>? = null

	@JdbcTypeCode(SqlTypes.JSON)
	@Column(name = "scene_photos")
	var scenePhotos: List<String>? = null

	@Column(length = 200)
	var court: String? = null

	@Column(length = 150)
	var judge: String? = null

	@Column(length = 500)
	var lawyers: String? = null

	@Column
	var settlement: String? = null

	@Column(name = "insurance_status", length = 255)
	var insuranceStatus: String? = null
}

interface TrafficReportRepository : JpaRepository<TrafficReportEntity, Long> {
	fun findByRefNumber(refNumber: String): Optional<TrafficReportEntity>
}
