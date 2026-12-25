package com.shieldops.task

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
@RequestMapping("/api/tasks")
class TaskController(private val service: TaskService) {

	@GetMapping
	@PreAuthorize("hasAuthority('tasks:read')")
	fun list(
		@RequestParam(required = false) entityType: String?,
		@RequestParam(required = false) entityId: Long?,
	): List<TaskResponse> = service.list(entityType, entityId)

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('tasks:read')")
	fun get(@PathVariable id: Long): TaskResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('tasks:create')")
	fun create(@Valid @RequestBody request: TaskRequest): TaskResponse = service.create(request)

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('tasks:update')")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: TaskRequest): TaskResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('tasks:delete')")
	fun delete(@PathVariable id: Long) = service.delete(id)
}
