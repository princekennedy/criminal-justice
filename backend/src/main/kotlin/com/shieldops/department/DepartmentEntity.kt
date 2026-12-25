package com.shieldops.department

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import jakarta.persistence.UniqueConstraint
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository

@Entity
@Table(
	name = "departments",
	uniqueConstraints = [
		UniqueConstraint(columnNames = ["name"]),
		UniqueConstraint(columnNames = ["code"]),
	],
)
@SQLRestriction("deleted_at IS NULL")
class Department : AuditEntity() {

	@Column(nullable = false, length = 150)
	var name: String = ""

	@Column(nullable = false, length = 50)
	var code: String = ""

	@Column(length = 500)
	var description: String? = null

	@Column(length = 50)
	var phone: String? = null

	@Column(length = 255)
	var email: String? = null

	@Column(nullable = false)
	var active: Boolean = true
}

interface DepartmentRepository : JpaRepository<Department, Long> {
	fun findByCode(code: String): Department?
	fun existsByName(name: String): Boolean
	fun existsByCode(code: String): Boolean
}
