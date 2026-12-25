package com.shieldops.dormant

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
@RequestMapping("/api/dormant-cases")
class DormantCaseController(private val service: DormantCaseService) {

	@GetMapping
	@PreAuthorize("hasAuthority('dormant:read')")
	fun list(@PageableDefault(size = 20) pageable: Pageable): Page<DormantCaseResponse> = service.list(pageable)

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('dormant:read')")
	fun get(@PathVariable id: Long): DormantCaseResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('dormant:create')")
	fun create(@Valid @RequestBody request: DormantCaseRequest): DormantCaseResponse = service.create(request)

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('dormant:update')")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: DormantCaseRequest): DormantCaseResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('dormant:delete')")
	fun delete(@PathVariable id: Long) = service.delete(id)
}
