package com.shieldops.fieldlog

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
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/field-logs")
class FieldLogController(private val service: FieldLogService) {

	@GetMapping
	@PreAuthorize("hasAuthority('fieldlogs:read')")
	fun list(@PageableDefault(size = 20) pageable: Pageable): Page<FieldLogResponse> = service.list(pageable)

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('fieldlogs:read')")
	fun get(@PathVariable id: Long): FieldLogResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('fieldlogs:create')")
	fun create(@Valid @RequestBody request: FieldLogRequest): FieldLogResponse = service.create(request)

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('fieldlogs:update')")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: FieldLogRequest): FieldLogResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('fieldlogs:delete')")
	fun delete(@PathVariable id: Long) = service.delete(id)
}
