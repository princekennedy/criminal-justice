package com.shieldops.vault

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.JdbcTypeCode
import org.hibernate.annotations.SQLRestriction
import org.hibernate.type.SqlTypes
import org.springframework.data.jpa.repository.JpaRepository
import java.time.Instant

@Entity
@Table(name = "cloud_vault")
@SQLRestriction("deleted_at IS NULL")
class CloudVaultEntity : AuditEntity() {

	@Column(name = "vault_ref", nullable = false, unique = true, length = 30)
	var vaultRef: String = ""

	@Column(name = "original_id", length = 100)
	var originalId: String? = null

	@Column(nullable = false, length = 300)
	var title: String = ""

	@Column(name = "source_module", length = 100)
	var sourceModule: String? = null

	@JdbcTypeCode(SqlTypes.JSON)
	@Column
	var payload: Map<String, Any?>? = null

	@Column(name = "deleted_by_name", length = 150)
	var deletedByName: String? = null

	@Column(name = "approved_by_name", length = 150)
	var approvedByName: String? = null

	@Column(name = "vault_deleted_at")
	var vaultDeletedAt: Instant? = null
}

interface CloudVaultRepository : JpaRepository<CloudVaultEntity, Long>
