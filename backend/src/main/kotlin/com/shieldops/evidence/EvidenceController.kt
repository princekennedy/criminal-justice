package com.shieldops.evidence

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
@RequestMapping("/api/evidence")
class EvidenceController(private val service: EvidenceService) {

	@GetMapping
	@PreAuthorize("hasAuthority('evidence:read')")
	fun list(@RequestParam(required = false) caseId: Long?): List<EvidenceResponse> = service.list(caseId)

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('evidence:read')")
	fun get(@PathVariable id: Long): EvidenceResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('evidence:create')")
	fun create(@Valid @RequestBody request: EvidenceRequest): EvidenceResponse = service.create(request)

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('evidence:update')")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: EvidenceRequest): EvidenceResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('evidence:delete')")
	fun delete(@PathVariable id: Long) = service.delete(id)
}
