package et.gov.police.service;

import et.gov.police.dto.EmployeeReviewRequest;
import et.gov.police.model.Employee;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.EmployeeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmployeeRecordServiceTest {
    @Mock
    private EmployeeRepository employeeRepository;

    @Test
    void policeHeadApprovalActivatesPendingStaffAndPersistsReviewer() {
        Employee employee = new Employee();
        employee.setEmploymentStatus(Employee.EmploymentStatus.PENDING_APPROVAL);
        User head = new User();
        head.setId(5L);
        head.setRole(Role.POLICE_HEAD);
        head.setFullName("Police Head");
        when(employeeRepository.findById(10L)).thenReturn(Optional.of(employee));
        when(employeeRepository.save(employee)).thenReturn(employee);

        EmployeeRecordService service = new EmployeeRecordService(employeeRepository);
        service.reviewRecord(10L, new EmployeeReviewRequest(true, "Verified HR details."), head);

        assertEquals(Employee.EmploymentStatus.ACTIVE, employee.getEmploymentStatus());
        assertSame(head, employee.getReviewedBy());
        assertEquals("Verified HR details.", employee.getReviewRemarks());
    }
}
