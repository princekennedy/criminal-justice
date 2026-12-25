package com.shieldops.config

import io.minio.BucketExistsArgs
import io.minio.MakeBucketArgs
import io.minio.MinioClient
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration
class MinioConfig(
	@Value("\${minio.endpoint}") private val endpoint: String,
	@Value("\${minio.access-key}") private val accessKey: String,
	@Value("\${minio.secret-key}") private val secretKey: String,
	@Value("\${minio.bucket}") val bucket: String,
) {

	private val log = LoggerFactory.getLogger(javaClass)

	@Bean
	fun minioClient(): MinioClient =
		MinioClient.builder()
			.endpoint(endpoint)
			.credentials(accessKey, secretKey)
			.build()

	@Bean
	fun minioBucketInitializer(client: MinioClient): ApplicationRunner = ApplicationRunner { _: ApplicationArguments ->
		try {
			if (!client.bucketExists(BucketExistsArgs.builder().bucket(bucket).build())) {
				client.makeBucket(MakeBucketArgs.builder().bucket(bucket).build())
				log.info("Created MinIO bucket '{}'", bucket)
			}
		} catch (e: Exception) {
			log.warn("Could not ensure MinIO bucket '{}': {}", bucket, e.message)
		}
	}
}
