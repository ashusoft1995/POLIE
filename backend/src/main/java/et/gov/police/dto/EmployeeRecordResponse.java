package et.gov.police.dto;

import et.gov.police.model.Employee;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record EmployeeRecordResponse(
        Long id,
        String fullName,
        String nationalId,
        LocalDate dateOfBirth,
        String phone,
        String email,
        String address,
        String badgeNumber,
        String rank,
        String department,
        String division,
        LocalDate joiningDate,
        Employee.EmploymentStatus employmentStatus,
        LocalDateTime createdAt,
        String reviewedBy,
        LocalDateTime reviewedAt,
        String reviewRemarks) {

    public static EmployeeRecordResponse from(Employee employee) {
        return new EmployeeRecordResponse(
                employee.getId(),
                employee.getFullName(),
                employee.getNationalId(),
                employee.getDateOfBirth(),
                employee.getPhone(),
                employee.getEmail(),
                employee.getAddress(),
                employee.getBadgeNumber(),
                employee.getRank(),
                employee.getDepartment(),
                employee.getDivision(),
                employee.getJoiningDate(),
                employee.getEmploymentStatus(),
                employee.getCreatedAt(),
                employee.getReviewedBy() == null ? null : employee.getReviewedBy().getFullName(),
                employee.getReviewedAt(),
                employee.getReviewRemarks());
    }
}
