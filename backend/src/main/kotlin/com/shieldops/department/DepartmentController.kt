package com.shieldops.department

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
@RequestMapping("/api/admin/departments")
@PreAuthorize("hasAuthority('admin:users')")
class DepartmentController(private val service: DepartmentService) {

	@GetMapping
	fun list(@PageableDefault(size = 20, sort = ["name"]) pageable: Pageable): Page<DepartmentResponse> =
		service.list(pageable)

	@GetMapping("/{id}")
	fun get(@PathVariable id: Long): DepartmentResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	fun create(@Valid @RequestBody request: DepartmentRequest): DepartmentResponse =
		service.create(request)

	@PutMapping("/{id}")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: DepartmentUpdateRequest): DepartmentResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	fun delete(@PathVariable id: Long) = service.delete(id)
}
