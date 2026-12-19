package et.gov.police.service;

import et.gov.police.dto.TrafficReportRequest;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.TrafficReport;
import et.gov.police.model.User;
import et.gov.police.repository.TrafficReportRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TrafficReportServiceTest {
    @Mock
    private TrafficReportRepository trafficReportRepository;
    @Mock
    private EmailService emailService;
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
}
