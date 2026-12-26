package com.shieldops.traffic

import com.shieldops.common.NotFoundException
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.time.LocalDate
import java.time.Year
import kotlin.random.Random

data class TrafficReportRequest(
	val refNumber: String? = null,
	val reportDate: LocalDate? = null,
	val location: String? = null,
	val plate: String? = null,
	val regStatus: String? = null,
	val licenseNo: String? = null,
	val licenseStatus: String? = null,
	val victimStatement: String? = null,
	val faultStatement: String? = null,
	val hospitalFiles: List<String>? = null,
	val scenePhotos: List<String>? = null,
	val court: String? = null,
	val judge: String? = null,
	val lawyers: String? = null,
	val settlement: String? = null,
	val insuranceStatus: String? = null,
)

data class TrafficVerificationResponse(
	val found: Boolean,
	val plate: String,
	val licenseNo: String,
	val regStatus: String?,
	val licenseStatus: String?,
	val reportRef: String?,
	val location: String?,
	val reportDate: String?,
)

data class TrafficReportResponse(
	val id: Long,
	val refNumber: String,
	val reportDate: LocalDate?,
	val location: String?,
	val plate: String?,
	val regStatus: String?,
	val licenseNo: String?,
	val licenseStatus: String?,
	val victimStatement: String?,
	val faultStatement: String?,
	val hospitalFiles: List<String>?,
	val scenePhotos: List<String>?,
	val court: String?,
	val judge: String?,
	val lawyers: String?,
	val settlement: String?,
	val insuranceStatus: String?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: TrafficReportEntity) = TrafficReportResponse(
			e.id!!, e.refNumber, e.reportDate, e.location, e.plate, e.regStatus, e.licenseNo,
			e.licenseStatus, e.victimStatement, e.faultStatement, e.hospitalFiles, e.scenePhotos,
			e.court, e.judge, e.lawyers, e.settlement, e.insuranceStatus, e.createdAt,
		)
	}
}

@Service
class TrafficReportService(private val repository: TrafficReportRepository) {

	@Transactional(readOnly = true)
	fun list(pageable: Pageable): Page<TrafficReportResponse> =
		repository.findAll(pageable).map { TrafficReportResponse.of(it) }

	@Transactional(readOnly = true)
	fun get(id: Long): TrafficReportResponse = TrafficReportResponse.of(find(id))

	@Transactional(readOnly = true)
	fun verify(plate: String?, licenseNo: String?): TrafficVerificationResponse {
		val normalizedPlate = plate?.trim()?.uppercase()?.takeIf { it.isNotEmpty() }
		val normalizedLicense = licenseNo?.trim()?.uppercase()?.takeIf { it.isNotEmpty() }
		val match = repository.findAll().firstOrNull { report ->
			(normalizedPlate != null && report.plate?.trim()?.uppercase() == normalizedPlate) ||
				(normalizedLicense != null && report.licenseNo?.trim()?.uppercase() == normalizedLicense)
		}
		return TrafficVerificationResponse(
			found = match != null,
			plate = normalizedPlate.orEmpty(),
			licenseNo = normalizedLicense.orEmpty(),
			regStatus = match?.regStatus,
			licenseStatus = match?.licenseStatus,
			reportRef = match?.refNumber,
			location = match?.location,
			reportDate = match?.reportDate?.toString(),
		)
	}

	@Transactional
	fun create(request: TrafficReportRequest): TrafficReportResponse {
		val entity = TrafficReportEntity().apply {
			refNumber = request.refNumber?.takeIf { it.isNotBlank() }
				?: "TR-${Year.now().value}-${(100..999).let { Random.nextInt(it.first, it.last + 1) }}"
			copyFrom(request)
		}
		return TrafficReportResponse.of(repository.save(entity))
	}

	@Transactional
	fun update(id: Long, request: TrafficReportRequest): TrafficReportResponse {
		val entity = find(id)
		request.refNumber?.takeIf { it.isNotBlank() }?.let { entity.refNumber = it }
		entity.copyFrom(request)
		return TrafficReportResponse.of(repository.save(entity))
	}

	@Transactional
	fun delete(id: Long) {
		find(id).apply { deletedAt = Instant.now() }.also { repository.save(it) }
	}

	private fun TrafficReportEntity.copyFrom(r: TrafficReportRequest) {
		reportDate = r.reportDate
		location = r.location
		plate = r.plate
		regStatus = r.regStatus
		licenseNo = r.licenseNo
		licenseStatus = r.licenseStatus
		victimStatement = r.victimStatement
		faultStatement = r.faultStatement
		hospitalFiles = r.hospitalFiles
		scenePhotos = r.scenePhotos
		court = r.court
		judge = r.judge
		lawyers = r.lawyers
		settlement = r.settlement
		insuranceStatus = r.insuranceStatus
	}

	private fun find(id: Long) = repository.findById(id)
		.orElseThrow { NotFoundException("Traffic report $id not found") }
}
