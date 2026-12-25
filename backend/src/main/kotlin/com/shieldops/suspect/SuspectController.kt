package com.shieldops.suspect

import jakarta.validation.Valid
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
@RequestMapping("/api/suspects")
class SuspectController(private val service: SuspectService) {

	@GetMapping
	@PreAuthorize("hasAuthority('suspects:read')")
	fun list(@RequestParam(required = false) caseId: Long?): List<SuspectResponse> = service.list(caseId)

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('suspects:read')")
	fun get(@PathVariable id: Long): SuspectResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('suspects:create')")
	fun create(@Valid @RequestBody request: SuspectRequest): SuspectResponse = service.create(request)

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('suspects:update')")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: SuspectRequest): SuspectResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('suspects:delete')")
	fun delete(@PathVariable id: Long) = service.delete(id)
}
