package com.learnora.course.repository;

import com.learnora.course.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Spring Data JPA repository for Course catalog operations and search queries.
 */
public interface CourseRepository extends JpaRepository<Course, Long> {

    List<Course> findAllByOrderByIdAsc();

    List<Course> findByTitleContainingIgnoreCaseOrderByIdAsc(String title);

    List<Course> findByCategoryIgnoreCaseOrderByIdAsc(String category);

    List<Course> findByTitleContainingIgnoreCaseAndCategoryIgnoreCaseOrderByIdAsc(String title, String category);
}
