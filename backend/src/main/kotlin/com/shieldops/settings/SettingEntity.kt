package com.shieldops.settings

import com.shieldops.user.User
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.Table
import org.springframework.data.jpa.repository.JpaRepository
import java.time.Instant

@Entity
@Table(name = "settings")
class Setting {

	@Id
	@Column(name = "`key`", length = 150)
	var key: String = ""

	@Column(name = "`value`", nullable = false, columnDefinition = "TEXT")
	var value: String = ""

	@Column(length = 500)
	var description: String? = null

	@Column(name = "created_at", nullable = false, updatable = false)
	var createdAt: Instant = Instant.now()

	@Column(name = "updated_at", nullable = false)
	var updatedAt: Instant = Instant.now()

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "updated_by")
	var updatedBy: User? = null
}

interface SettingRepository : JpaRepository<Setting, String>
