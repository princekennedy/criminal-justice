package com.shieldops.user

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.JoinColumn
import jakarta.persistence.JoinTable
import jakarta.persistence.ManyToMany
import jakarta.persistence.Table
import jakarta.persistence.UniqueConstraint
import org.hibernate.annotations.SQLRestriction

@Entity
@Table(
	name = "roles",
	uniqueConstraints = [UniqueConstraint(columnNames = ["code"])],
)
@SQLRestriction("deleted_at IS NULL")
class Role : AuditEntity() {

	@Column(nullable = false, length = 50)
	var code: String = ""

	@Column(nullable = false, length = 100)
	var name: String = ""

	@Column(length = 500)
	var description: String? = null

	@ManyToMany(fetch = FetchType.EAGER)
	@JoinTable(
		name = "role_permissions",
		joinColumns = [JoinColumn(name = "role_id")],
		inverseJoinColumns = [JoinColumn(name = "permission_id")],
	)
	var permissions: MutableSet<Permission> = mutableSetOf()
}
