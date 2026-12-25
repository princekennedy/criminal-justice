package com.shieldops.victim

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
@RequestMapping("/api/victims")
class VictimController(private val service: VictimService) {

	@GetMapping
	@PreAuthorize("hasAuthority('victims:read')")
	fun list(@RequestParam(required = false) caseId: Long?): List<VictimResponse> = service.list(caseId)

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('victims:read')")
	fun get(@PathVariable id: Long): VictimResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('victims:create')")
	fun create(@Valid @RequestBody request: VictimRequest): VictimResponse = service.create(request)

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('victims:update')")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: VictimRequest): VictimResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('victims:delete')")
	fun delete(@PathVariable id: Long) = service.delete(id)
}
