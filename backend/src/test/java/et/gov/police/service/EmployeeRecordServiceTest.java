package et.gov.police.service;

import et.gov.police.dto.EmployeeReviewRequest;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Employee;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.EmployeeRepository;
import et.gov.police.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import org.mockito.ArgumentCaptor;

@ExtendWith(MockitoExtension.class)
class EmployeeRecordServiceTest {
    @Mock
    private EmployeeRepository employeeRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private EmailService emailService;
    @Mock
    private PasswordEncoder passwordEncoder;

    @Test
    void policeHeadApprovalAssignsOfficerRoleCreatesDisabledAccountAndSendsActivationEmail() {
        Employee employee = new Employee();
        employee.setEmploymentStatus(Employee.EmploymentStatus.PENDING_APPROVAL);
        employee.setFullName("Officer Example");
        employee.setEmail("officer@example.com");
        employee.setBadgeNumber("BADGE-123");
        employee.setRank("Sergeant");
        employee.setPhone("0912345678");
        User head = new User();
        head.setId(5L);
        head.setRole(Role.POLICE_HEAD);
        head.setFullName("Police Head");
        when(employeeRepository.findById(10L)).thenReturn(Optional.of(employee));
        when(employeeRepository.save(employee)).thenReturn(employee);
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(passwordEncoder.encode(anyString())).thenReturn("hashed-random-password");

        EmployeeRecordService service = new EmployeeRecordService(
                employeeRepository, userRepository, emailService, passwordEncoder);
        ReflectionTestUtils.setField(service, "frontendUrl", "https://police.example");
        service.reviewRecord(10L, new EmployeeReviewRequest(true, "Verified HR details.", "DETECTIVE"), head);

        assertEquals(Employee.EmploymentStatus.ACTIVE, employee.getEmploymentStatus());
        assertSame(head, employee.getReviewedBy());
        assertEquals("Verified HR details.", employee.getReviewRemarks());
        assertEquals(Role.DETECTIVE, employee.getUser().getRole());
        assertEquals("BADGE-123", employee.getUser().getUsername());
        assertEquals("officer@example.com", employee.getUser().getEmail());
        assertEquals(false, employee.getUser().isEnabled());
        assertEquals(false, employee.getUser().isAccountActivated());
        verify(emailService).sendOfficerActivationEmail(
                org.mockito.ArgumentMatchers.eq("officer@example.com"),
                org.mockito.ArgumentMatchers.eq("Officer Example"),
                org.mockito.ArgumentMatchers.contains("https://police.example/activate-account?token="));
    }

    @Test
    void policeHeadCannotAssignAnUnapprovedRole() {
        Employee employee = new Employee();
        employee.setEmploymentStatus(Employee.EmploymentStatus.PENDING_APPROVAL);
        User head = new User();
        head.setRole(Role.POLICE_HEAD);
        when(employeeRepository.findById(10L)).thenReturn(Optional.of(employee));
        EmployeeRecordService service = new EmployeeRecordService(
                employeeRepository, userRepository, emailService, passwordEncoder);

        assertThrows(ValidationException.class, () -> service.reviewRecord(
                10L, new EmployeeReviewRequest(true, null, "POLICE_HEAD"), head));

        verifyNoInteractions(userRepository, emailService);
    }

    @Test
    void policeHeadCanAssignHrAndTrafficRoles() {
        User head = new User();
        head.setRole(Role.POLICE_HEAD);
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(passwordEncoder.encode(anyString())).thenReturn("hashed-random-password");

        EmployeeRecordService service = new EmployeeRecordService(
                employeeRepository, userRepository, emailService, passwordEncoder);
        ReflectionTestUtils.setField(service, "frontendUrl", "https://police.example");

        long id = 20;
        for (Role role : List.of(Role.SYSTEM_ADMIN, Role.HR, Role.TRAFFIC)) {
            Employee employee = new Employee();
            employee.setEmploymentStatus(Employee.EmploymentStatus.PENDING_APPROVAL);
            employee.setFullName("Staff Example");
            employee.setEmail("staff" + role.name().toLowerCase() + "@example.com");
            employee.setBadgeNumber("BADGE-" + id);
            when(employeeRepository.findById(id)).thenReturn(Optional.of(employee));
            when(employeeRepository.save(employee)).thenReturn(employee);

            service.reviewRecord(id, new EmployeeReviewRequest(true, null, role.name()), head);

            assertEquals(role, employee.getUser().getRole());
            id++;
        }
    }
}
