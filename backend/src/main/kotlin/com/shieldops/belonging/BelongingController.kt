package com.shieldops.belonging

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
@RequestMapping("/api/belongings")
class BelongingController(private val service: BelongingService) {

	@GetMapping
	@PreAuthorize("hasAuthority('belongings:read')")
	fun list(@RequestParam(required = false) caseId: Long?): List<BelongingResponse> = service.list(caseId)

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('belongings:read')")
	fun get(@PathVariable id: Long): BelongingResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('belongings:create')")
	fun create(@Valid @RequestBody request: BelongingRequest): BelongingResponse = service.create(request)

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('belongings:update')")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: BelongingRequest): BelongingResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('belongings:delete')")
	fun delete(@PathVariable id: Long) = service.delete(id)
}
