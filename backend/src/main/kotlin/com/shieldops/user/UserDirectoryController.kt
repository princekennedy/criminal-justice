package com.shieldops.user

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/users")
class UserDirectoryController(private val userService: UserService) {

	@GetMapping("/directory")
	fun directory(): List<UserDirectoryResponse> = userService.directory()
}
