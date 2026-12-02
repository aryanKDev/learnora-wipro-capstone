package com.learnora.course.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/**
 * Request DTO for creating and updating courses per docs/06_API_SPECIFICATION.md.
 */
public class CourseRequest {

    @NotBlank(message = "Course title is required.")
    @Size(min = 3, max = 150, message = "Course title must be between 3 and 150 characters.")
    private String title;

    @NotBlank(message = "Course category is required.")
    @Size(min = 2, max = 80, message = "Course category must be between 2 and 80 characters.")
    private String category;

    @NotBlank(message = "Course description is required.")
    @Size(min = 10, max = 2000, message = "Course description must be between 10 and 2000 characters.")
    private String description;

    @NotBlank(message = "Course duration is required.")
    @Size(min = 2, max = 50, message = "Course duration must be between 2 and 50 characters.")
    private String duration;

    @NotBlank(message = "Trainer name is required.")
    @Size(min = 2, max = 100, message = "Trainer name must be between 2 and 100 characters.")
    private String trainer;

    @NotNull(message = "Course fee is required.")
    @DecimalMin(value = "0.00", inclusive = true, message = "Course fee must be zero or positive.")
    @Digits(integer = 8, fraction = 2, message = "Course fee must have at most 8 integer digits and 2 decimal places.")
    private BigDecimal fee;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getTrainer() {
        return trainer;
    }

    public void setTrainer(String trainer) {
        this.trainer = trainer;
    }

    public BigDecimal getFee() {
        return fee;
    }

    public void setFee(BigDecimal fee) {
        this.fee = fee;
    }
}
