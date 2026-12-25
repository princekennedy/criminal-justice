package com.shieldops.document

import com.shieldops.common.NotFoundException
import com.shieldops.config.MinioConfig
import com.shieldops.security.AuthenticatedUser
import io.minio.GetObjectArgs
import io.minio.MinioClient
import io.minio.PutObjectArgs
import io.minio.RemoveObjectArgs
import org.springframework.core.io.InputStreamResource
import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.multipart.MultipartFile
import java.io.ByteArrayInputStream
import java.security.MessageDigest
import java.time.Instant
import java.util.UUID

data class DocumentResponse(
	val id: Long,
	val entityType: String,
	val entityId: Long,
	val fileName: String,
	val contentType: String?,
	val sizeBytes: Long?,
	val checksum: String?,
	val uploadedBy: String?,
	val createdAt: Instant?,
) {
	companion object {
		fun of(e: DocumentEntity) = DocumentResponse(
			e.id!!, e.entityType, e.entityId, e.fileName, e.contentType,
			e.sizeBytes, e.checksum, e.uploadedBy?.username, e.createdAt,
		)
	}
}

@Service
class DocumentService(
	private val repository: DocumentRepository,
	private val minioClient: MinioClient,
	private val minioConfig: MinioConfig,
) {

	@Transactional(readOnly = true)
	fun list(entityType: String, entityId: Long): List<DocumentResponse> =
		repository.findByEntityTypeAndEntityId(entityType, entityId).map { DocumentResponse.of(it) }

	@Transactional
	fun upload(
		entityType: String,
		entityId: Long,
		file: MultipartFile,
		principal: AuthenticatedUser?,
	): DocumentResponse {
		if (file.isEmpty) throw com.shieldops.common.BadRequestException("File is empty")

		val bytes = file.bytes
		val key = "${entityType.uppercase()}/$entityId/${UUID.randomUUID()}-${sanitize(file.originalFilename ?: "file")}"
		val bucket = minioConfig.bucket

		minioClient.putObject(
			PutObjectArgs.builder()
				.bucket(bucket)
				.`object`(key)
				.stream(ByteArrayInputStream(bytes), bytes.size.toLong(), -1)
				.contentType(file.contentType ?: MediaType.APPLICATION_OCTET_STREAM_VALUE)
				.build(),
		)

		val entity = DocumentEntity().apply {
			this.entityType = entityType.uppercase()
			this.entityId = entityId
			fileName = file.originalFilename ?: "file"
			contentType = file.contentType
			sizeBytes = bytes.size.toLong()
			minioBucket = bucket
			minioKey = key
			checksum = sha256(bytes)
			uploadedBy = principal?.user
		}
		return DocumentResponse.of(repository.save(entity))
	}

	@Transactional(readOnly = true)
	fun download(id: Long): ResponseEntity<InputStreamResource> {
		val doc = repository.findById(id).orElseThrow { NotFoundException("Document $id not found") }
		val stream = minioClient.getObject(
			GetObjectArgs.builder().bucket(doc.minioBucket).`object`(doc.minioKey).build(),
		)
		val headers = HttpHeaders().apply {
			contentType = MediaType.parseMediaType(doc.contentType ?: MediaType.APPLICATION_OCTET_STREAM_VALUE)
			contentDisposition = org.springframework.http.ContentDisposition.attachment()
				.filename(doc.fileName).build()
			doc.sizeBytes?.let { contentLength = it }
		}
		return ResponseEntity.ok().headers(headers).body(InputStreamResource(stream))
	}

	@Transactional
	fun delete(id: Long, principal: AuthenticatedUser?) {
		val doc = repository.findById(id).orElseThrow { NotFoundException("Document $id not found") }
		try {
			minioClient.removeObject(
				RemoveObjectArgs.builder().bucket(doc.minioBucket).`object`(doc.minioKey).build(),
			)
		} catch (e: Exception) {
			// Object may already be gone; still soft-delete the row.
		}
		doc.deletedAt = Instant.now()
		repository.save(doc)
	}

	private fun sanitize(name: String): String =
		name.replace(Regex("[^A-Za-z0-9._-]"), "_")

	private fun sha256(bytes: ByteArray): String {
		val digest = MessageDigest.getInstance("SHA-256").digest(bytes)
		return digest.joinToString("") { "%02x".format(it) }
	}
}
