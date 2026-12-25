package com.shieldops

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class ShieldOpsApplication

fun main(args: Array<String>) {
	runApplication<ShieldOpsApplication>(*args)
}
