package et.gov.police.service;

import et.gov.police.dto.TrafficReportRequest;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Role;
import et.gov.police.model.TrafficReport;
import et.gov.police.model.User;
import et.gov.police.repository.TrafficReportRepository;
import et.gov.police.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TrafficReportServiceTest {
    @Mock
    private TrafficReportRepository trafficReportRepository;
    @Mock
    private EmailService emailService;
    @Mock
    private UserRepository userRepository;
    @InjectMocks
    private TrafficReportService trafficReportService;

    @Test
    void savesCitizenSubmissionFieldsAndLinksTheAccount() {
        when(trafficReportRepository.save(any(TrafficReport.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        TrafficReportRequest request = new TrafficReportRequest();
        request.setIncidentType("Collision");
        request.setDescription("A vehicle collided with another vehicle at the main intersection.");
        request.setLocation("Main market intersection");
        request.setIncidentDate(LocalDateTime.of(2026, 12, 18, 8, 30));
        request.setDriverDescription("Blue jacket, approximately 1.7 meters tall");
        request.setVehiclePlateNumber("AA-12345");

        User citizen = new User();
        citizen.setFullName("Test Citizen");
        citizen.setPhone("0912345678");

        TrafficReport saved = trafficReportService.submitReport(request, citizen);

        assertEquals("Blue jacket, approximately 1.7 meters tall", saved.getDriverDescription());
        assertEquals("AA-12345", saved.getVehiclePlateNumber());
        assertEquals(citizen, saved.getSubmittedBy());
        assertEquals(TrafficReport.ReportStatus.PENDING, saved.getStatus());
        verify(trafficReportRepository).save(any(TrafficReport.class));
    }

    @Test
    void rejectsIncompleteTrafficReportsInsteadOfSavingPlaceholderData() {
        TrafficReportRequest request = new TrafficReportRequest();
        request.setIncidentType("Collision");
        request.setDescription("Too short");
        request.setLocation("Main market");
        request.setIncidentDate(LocalDateTime.of(2026, 12, 18, 8, 30));
        request.setDriverDescription("Driver details");

        assertThrows(ValidationException.class, () -> trafficReportService.submitReport(request, new User()));
        verify(trafficReportRepository, never()).save(any(TrafficReport.class));
    }

    @Test
    void assignsTrafficReportToActiveTrafficOfficer() {
        User assigningOfficer = user(2L, Role.TRAFFIC);
        User assignedOfficer = user(3L, Role.TRAFFIC);
        assignedOfficer.setFullName("Traffic Officer");
        TrafficReport report = report();
        report.setStatus(TrafficReport.ReportStatus.UNDER_REVIEW);
        when(trafficReportRepository.findById(7L)).thenReturn(Optional.of(report));
        when(userRepository.findById(3L)).thenReturn(Optional.of(assignedOfficer));
        when(trafficReportRepository.save(report)).thenReturn(report);

        TrafficReport assigned = trafficReportService.assignOfficer(7L, 3L, assigningOfficer);

        assertSame(assignedOfficer, assigned.getAssignedOfficer());
        assertEquals(TrafficReport.ReportStatus.ASSIGNED, assigned.getStatus());
        verify(trafficReportRepository).save(report);
    }

    @Test
    void preventiveCanForwardPendingTrafficReportToPoliceHead() {
        User preventive = user(4L, Role.PREVENTIVE);
        TrafficReport report = report();
        when(trafficReportRepository.findById(7L)).thenReturn(Optional.of(report));
        when(trafficReportRepository.save(report)).thenReturn(report);

        TrafficReport forwarded = trafficReportService.updateStatus(
                7L, TrafficReport.ReportStatus.UNDER_REVIEW, null, preventive);

        assertEquals(TrafficReport.ReportStatus.UNDER_REVIEW, forwarded.getStatus());
        verify(trafficReportRepository).save(report);
    }

    @Test
    void preventiveCannotForwardTrafficReportMoreThanOnce() {
        User preventive = user(4L, Role.PREVENTIVE);
        TrafficReport report = report();
        report.setStatus(TrafficReport.ReportStatus.UNDER_REVIEW);
        when(trafficReportRepository.findById(7L)).thenReturn(Optional.of(report));

        assertThrows(ValidationException.class, () -> trafficReportService.updateStatus(
                7L, TrafficReport.ReportStatus.UNDER_REVIEW, null, preventive));
        verify(trafficReportRepository, never()).save(any(TrafficReport.class));
    }

    @Test
    void policeHeadCannotSkipPreventiveTrafficReview() {
        User head = user(1L, Role.POLICE_HEAD);
        TrafficReport report = report();
        when(trafficReportRepository.findById(7L)).thenReturn(Optional.of(report));

        assertThrows(ValidationException.class, () -> trafficReportService.updateStatus(
                7L, TrafficReport.ReportStatus.UNDER_REVIEW, null, head));
        verify(trafficReportRepository, never()).save(any(TrafficReport.class));
    }

    @Test
    void returnsOnlyReportsAssignedToRequestedTrafficOfficer() {
        User officer = user(3L, Role.TRAFFIC);
        User requestingOfficer = user(3L, Role.TRAFFIC);
        List<TrafficReport> assignedReports = List.of(report());
        when(userRepository.findById(3L)).thenReturn(Optional.of(officer));
        when(trafficReportRepository.findByAssignedOfficerOrderBySubmittedAtDesc(officer))
                .thenReturn(assignedReports);

        assertSame(assignedReports, trafficReportService.getOfficerReports(3L, requestingOfficer));
        verify(trafficReportRepository).findByAssignedOfficerOrderBySubmittedAtDesc(officer);
    }

    @Test
    void trafficOfficerCannotReadAnotherOfficersReports() {
        User requestingOfficer = user(2L, Role.TRAFFIC);

        assertThrows(ValidationException.class,
                () -> trafficReportService.getOfficerReports(3L, requestingOfficer));
        verifyNoInteractions(userRepository, trafficReportRepository);
    }

    private TrafficReport report() {
        TrafficReport report = new TrafficReport();
        report.setReportNumber("TRF-7");
        report.setReporterName("Citizen");
        report.setReporterEmail("citizen@example.com");
        report.setStatus(TrafficReport.ReportStatus.PENDING);
        return report;
    }

    private User user(Long id, Role role) {
        User user = new User();
        user.setId(id);
        user.setRole(role);
        user.setEnabled(true);
        return user;
    }
}
