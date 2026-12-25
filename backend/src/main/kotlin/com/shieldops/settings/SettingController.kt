package com.shieldops.settings

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/settings")
class SettingController(private val service: SettingService) {

	@GetMapping
	fun list(): List<SettingResponse> = service.list()

	@GetMapping("/{key}")
	fun get(@PathVariable key: String): SettingResponse = service.get(key)
}
