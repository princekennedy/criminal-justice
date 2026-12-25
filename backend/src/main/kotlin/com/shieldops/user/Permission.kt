package com.shieldops.user

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import jakarta.persistence.UniqueConstraint
import org.hibernate.annotations.SQLRestriction

@Entity
@Table(
	name = "permissions",
	uniqueConstraints = [UniqueConstraint(columnNames = ["code"])],
)
@SQLRestriction("deleted_at IS NULL")
class Permission : AuditEntity() {

	@Column(nullable = false, length = 100)
	var code: String = ""

	@Column(length = 255)
	var description: String? = null
}
