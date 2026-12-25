package com.shieldops.settings

import jakarta.validation.Valid
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/admin/settings")
@PreAuthorize("hasAuthority('settings:manage')")
class AdminSettingController(private val service: SettingService) {

	@PutMapping("/{key}")
	fun upsert(@PathVariable key: String, @Valid @RequestBody request: SettingUpdateRequest): SettingResponse =
		service.upsert(key, request)
}
