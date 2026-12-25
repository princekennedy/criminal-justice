package com.shieldops.common

import org.springframework.http.HttpStatus
import org.springframework.http.ProblemDetail
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import java.time.Instant

class NotFoundException(message: String) : RuntimeException(message)

class BadRequestException(message: String) : RuntimeException(message)

@RestControllerAdvice
class GlobalExceptionHandler {

	@ExceptionHandler(NotFoundException::class)
	fun notFound(ex: NotFoundException): ProblemDetail =
		ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.message ?: "Not found").apply {
			setProperty("timestamp", Instant.now().toString())
		}

	@ExceptionHandler(BadRequestException::class)
	fun badRequest(ex: BadRequestException): ProblemDetail =
		ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.message ?: "Bad request").apply {
			setProperty("timestamp", Instant.now().toString())
		}

	@ExceptionHandler(MethodArgumentNotValidException::class)
	fun validation(ex: MethodArgumentNotValidException): ProblemDetail {
		val errors = ex.bindingResult.fieldErrors.joinToString("; ") { "${it.field}: ${it.defaultMessage}" }
		return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, errors).apply {
			setProperty("timestamp", Instant.now().toString())
		}
	}
}
