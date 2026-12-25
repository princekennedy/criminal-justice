package com.shieldops.user

import com.shieldops.common.AuditEntity
import com.shieldops.department.Department
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.JoinColumn
import jakarta.persistence.JoinTable
import jakarta.persistence.ManyToMany
import jakarta.persistence.ManyToOne
import jakarta.persistence.Table
import jakarta.persistence.UniqueConstraint
import org.hibernate.annotations.SQLRestriction

@Entity
@Table(
	name = "users",
	uniqueConstraints = [
		UniqueConstraint(columnNames = ["username"]),
		UniqueConstraint(columnNames = ["email"]),
	],
)
@SQLRestriction("deleted_at IS NULL")
class User : AuditEntity() {

	@Column(nullable = false, length = 100)
	var username: String = ""

	@Column(nullable = false, length = 255)
	var email: String = ""

	@Column(name = "password_hash", nullable = false)
	var passwordHash: String = ""

	@Column(name = "full_name")
	var fullName: String? = null

	@Column(name = "badge_id", length = 50)
	var badgeId: String? = null

	@Column(length = 255)
	var unit: String? = null

	@Column(name = "photo_url", length = 500)
	var photoUrl: String? = null

	@ManyToOne(fetch = FetchType.EAGER)
	@JoinColumn(name = "department_id")
	var department: Department? = null

	@Column(nullable = false)
	var active: Boolean = true

	@ManyToMany(fetch = FetchType.EAGER)
	@JoinTable(
		name = "user_roles",
		joinColumns = [JoinColumn(name = "user_id")],
		inverseJoinColumns = [JoinColumn(name = "role_id")],
	)
	var roles: MutableSet<Role> = mutableSetOf()

	val authorities: Set<String>
		get() = roles.flatMap { it.permissions.map { p -> p.code } }.toSet()
}
