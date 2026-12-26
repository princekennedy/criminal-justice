package com.shieldops.audit

import jakarta.validation.Valid
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.domain.Sort
import org.springframework.data.web.PageableDefault
import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/audit-logs")
@PreAuthorize("hasAuthority('audit:read')")
class AuditLogController(private val service: AuditLogService) {

	@GetMapping
	fun list(
		@PageableDefault(size = 20, sort = ["createdAt"], direction = Sort.Direction.DESC) pageable: Pageable,
	): Page<AuditLogResponse> =
		service.list(pageable)

	@GetMapping("/{id}")
	fun get(@PathVariable id: Long): AuditLogResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('audit:create')")
	fun create(@Valid @RequestBody request: AuditLogRequest): AuditLogResponse = service.create(request)
}
