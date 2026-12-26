package com.shieldops.traffic

import jakarta.validation.Valid
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.web.PageableDefault
import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/traffic-reports")
class TrafficReportController(private val service: TrafficReportService) {

	@GetMapping
	@PreAuthorize("hasAuthority('traffic:read')")
	fun list(@PageableDefault(size = 20) pageable: Pageable): Page<TrafficReportResponse> = service.list(pageable)

	@GetMapping("/verify")
	@PreAuthorize("hasAuthority('traffic:read')")
	fun verify(
		@RequestParam(required = false) plate: String?,
		@RequestParam(required = false) licenseNo: String?,
	): TrafficVerificationResponse = service.verify(plate, licenseNo)

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('traffic:read')")
	fun get(@PathVariable id: Long): TrafficReportResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('traffic:create')")
	fun create(@Valid @RequestBody request: TrafficReportRequest): TrafficReportResponse = service.create(request)

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('traffic:update')")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: TrafficReportRequest): TrafficReportResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('traffic:delete')")
	fun delete(@PathVariable id: Long) = service.delete(id)
}
