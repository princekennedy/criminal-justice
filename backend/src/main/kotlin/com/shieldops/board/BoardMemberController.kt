package com.shieldops.board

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
@RequestMapping("/api/board-members")
@PreAuthorize("hasAuthority('board:manage')")
class BoardMemberController(private val service: BoardMemberService) {

	@GetMapping
	fun list(@PageableDefault(size = 20) pageable: Pageable): Page<BoardMemberResponse> = service.list(pageable)

	@GetMapping("/{id}")
	fun get(@PathVariable id: Long): BoardMemberResponse = service.get(id)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	fun create(@Valid @RequestBody request: BoardMemberRequest): BoardMemberResponse = service.create(request)

	@PutMapping("/{id}")
	fun update(@PathVariable id: Long, @Valid @RequestBody request: BoardMemberRequest): BoardMemberResponse =
		service.update(id, request)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	fun delete(@PathVariable id: Long) = service.delete(id)
}
