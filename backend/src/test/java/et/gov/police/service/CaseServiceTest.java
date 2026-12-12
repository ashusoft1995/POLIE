package et.gov.police.service;

import et.gov.police.dto.CaseRequest;
import et.gov.police.model.Case;
import et.gov.police.model.CrimeReport;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.CaseRepository;
import et.gov.police.repository.CrimeReportRepository;
import et.gov.police.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CaseServiceTest {
    @Mock
    private CaseRepository caseRepository;
    @Mock
    private CrimeReportRepository crimeReportRepository;
    @Mock
    private UserRepository userRepository;

    private CaseService caseService;

    @BeforeEach
    void setUp() {
        caseService = new CaseService(caseRepository, crimeReportRepository, userRepository);
    }

    @Test
    void createsAndAssignsCaseLinkedToCrimeReport() {
        User detective = user(2L, Role.DETECTIVE);
        User creator = user(1L, Role.PREVENTIVE);
        CrimeReport report = new CrimeReport();
        report.setStatus(CrimeReport.ReportStatus.PENDING);

        when(userRepository.findById(2L)).thenReturn(Optional.of(detective));
        when(userRepository.findById(1L)).thenReturn(Optional.of(creator));
        when(crimeReportRepository.findById(9L)).thenReturn(Optional.of(report));
        when(caseRepository.findByRelatedCrimeReport(report)).thenReturn(Optional.empty());
        when(caseRepository.save(any(Case.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(crimeReportRepository.save(report)).thenReturn(report);

        Case created = caseService.createCase(request(2L, 9L), 1L);

        assertSame(report, created.getRelatedCrimeReport());
        assertSame(detective, created.getAssignedDetective());
        assertEquals(CrimeReport.ReportStatus.ASSIGNED, report.getStatus());
        assertSame(detective, report.getAssignedOfficer());
        verify(caseRepository).save(created);
        verify(crimeReportRepository).save(report);
    }

    @Test
    void reassignsExistingCaseInsteadOfCreatingDuplicate() {
        User detective = user(2L, Role.DETECTIVE);
        User creator = user(1L, Role.PREVENTIVE);
        CrimeReport report = new CrimeReport();
        report.setStatus(CrimeReport.ReportStatus.ASSIGNED);
        Case existing = new Case();
        existing.setRelatedCrimeReport(report);

        when(userRepository.findById(2L)).thenReturn(Optional.of(detective));
        when(userRepository.findById(1L)).thenReturn(Optional.of(creator));
        when(crimeReportRepository.findById(9L)).thenReturn(Optional.of(report));
        when(caseRepository.findByRelatedCrimeReport(report)).thenReturn(Optional.of(existing));
        when(caseRepository.save(existing)).thenReturn(existing);
        when(crimeReportRepository.save(report)).thenReturn(report);

        Case reassigned = caseService.createCase(request(2L, 9L), 1L);

        assertSame(existing, reassigned);
        assertSame(detective, reassigned.getAssignedDetective());
        assertSame(detective, report.getAssignedOfficer());
        verify(caseRepository).save(existing);
    }

    private static User user(Long id, Role role) {
        User user = new User();
        user.setId(id);
        user.setRole(role);
        user.setEnabled(true);
        return user;
    }

    private static CaseRequest request(Long detectiveId, Long reportId) {
        CaseRequest request = new CaseRequest();
        request.setTitle("Theft at market");
        request.setCaseType("THEFT");
        request.setDescription("Reported theft and suspect information.");
        request.setPriority("MEDIUM");
        request.setLocation("Central market");
        request.setIncidentDate("2025-01-10");
        request.setAssignedDetectiveId(detectiveId);
        request.setCrimeReportId(reportId);
        return request;
    }
}
