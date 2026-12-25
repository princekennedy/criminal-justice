package com.shieldops.document

import com.shieldops.security.AuthenticatedUser
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("/api/documents")
class DocumentController(private val service: DocumentService) {

	@GetMapping
	@PreAuthorize("hasAuthority('documents:read')")
	fun list(
		@RequestParam entityType: String,
		@RequestParam entityId: Long,
	): List<DocumentResponse> = service.list(entityType, entityId)

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('documents:upload')")
	fun upload(
		@RequestParam entityType: String,
		@RequestParam entityId: Long,
		@RequestParam("file") file: MultipartFile,
		@AuthenticationPrincipal principal: AuthenticatedUser?,
	): DocumentResponse = service.upload(entityType, entityId, file, principal)

	@GetMapping("/{id}/download")
	@PreAuthorize("hasAuthority('documents:download')")
	fun download(@PathVariable id: Long): ResponseEntity<org.springframework.core.io.InputStreamResource> =
		service.download(id)

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('documents:delete')")
	fun delete(
		@PathVariable id: Long,
		@AuthenticationPrincipal principal: AuthenticatedUser?,
	) = service.delete(id, principal)
}
