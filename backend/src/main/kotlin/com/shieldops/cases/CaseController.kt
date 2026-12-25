package com.shieldops.cases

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
@RequestMapping("/api/cases")
class CaseController(private val service: CaseService) {

	@GetMapping
	@PreAuthorize("hasAuthority('cases:read')")
	fun list(@PageableDefault(size = 20) pageable: Pageable): Page<CaseResponse> = service.list(pageable)

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('cases:read')")
	fun get(@PathVariable id: Long): CaseResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('cases:create')")
	fun create(@Valid @RequestBody request: CaseRequest): CaseResponse = service.create(request)

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('cases:update')")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: CaseRequest): CaseResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('cases:delete')")
	fun delete(@PathVariable id: Long) = service.delete(id)
}
