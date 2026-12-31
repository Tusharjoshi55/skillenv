package com.skillenv.api.config;

import java.util.List;

import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableCaching
public class CacheConfig {

    public static final String CACHE_INTERNSHIPS = "internships";
    public static final String CACHE_INTERNSHIP_BY_ID = "internshipById";
    public static final String CACHE_CURRICULUM_DAYS = "curriculumDays";
    public static final String CACHE_VIDEO_COURSES = "videoCourses";

    @Bean
    public CacheManager cacheManager() {
        ConcurrentMapCacheManager manager = new ConcurrentMapCacheManager();
        manager.setCacheNames(List.of(
                CACHE_INTERNSHIPS,
                CACHE_INTERNSHIP_BY_ID,
                CACHE_CURRICULUM_DAYS,
                CACHE_VIDEO_COURSES
        ));
        return manager;
    }
}
