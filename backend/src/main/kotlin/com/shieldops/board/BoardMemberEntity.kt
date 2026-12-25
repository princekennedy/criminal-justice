package com.shieldops.board

import com.shieldops.common.AuditEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Table
import org.hibernate.annotations.SQLRestriction
import org.springframework.data.jpa.repository.JpaRepository

@Entity
@Table(name = "board_members")
@SQLRestriction("deleted_at IS NULL")
class BoardMemberEntity : AuditEntity() {

	@Column(nullable = false, length = 200)
	var name: String = ""

	@Column(length = 150)
	var role: String? = null

	@Column(nullable = false)
	var approved: Boolean = false
}

interface BoardMemberRepository : JpaRepository<BoardMemberEntity, Long>
