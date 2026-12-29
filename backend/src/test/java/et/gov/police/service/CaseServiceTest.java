package et.gov.police.service;

import et.gov.police.dto.CaseRequest;
import et.gov.police.dto.CaseClosureRequest;
import et.gov.police.dto.CaseClosureReviewRequest;
import et.gov.police.model.Case;
import et.gov.police.model.CrimeReport;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.exception.ValidationException;
import et.gov.police.repository.CaseRepository;
import et.gov.police.repository.CrimeReportRepository;
import et.gov.police.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.test.util.ReflectionTestUtils;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.eq;

@ExtendWith(MockitoExtension.class)
class CaseServiceTest {
    @Mock
    private CaseRepository caseRepository;
    @Mock
    private CrimeReportRepository crimeReportRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private EmailService emailService;

    private CaseService caseService;

    @BeforeEach
    void setUp() {
        caseService = new CaseService(caseRepository, crimeReportRepository, userRepository);
        ReflectionTestUtils.setField(caseService, "emailService", emailService);
    }

    @Test
    void createsAndAssignsCaseLinkedToCrimeReport() {
        User detective = user(2L, Role.DETECTIVE);
        User creator = user(1L, Role.POLICE_HEAD);
        CrimeReport report = new CrimeReport();
        report.setStatus(CrimeReport.ReportStatus.UNDER_REVIEW);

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
        User creator = user(1L, Role.POLICE_HEAD);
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

    @Test
    void closureRequestRequiresPoliceHeadDecisionBeforeClosingCase() {
        User detective = user(2L, Role.DETECTIVE);
        User head = user(3L, Role.POLICE_HEAD);
        detective.setFullName("Detective Example");
        head.setFullName("Police Head");
        head.setEmail("head@example.com");
        Case caseEntity = new Case();
        caseEntity.setId(7L);
        caseEntity.setCaseNumber("CASE-7");
        caseEntity.setTitle("Example case");
        caseEntity.setAssignedDetective(detective);
        caseEntity.setStatus(Case.CaseStatus.UNDER_INVESTIGATION);
        when(caseRepository.findById(7L)).thenReturn(Optional.of(caseEntity));
        when(caseRepository.save(caseEntity)).thenReturn(caseEntity);
        when(userRepository.findByRole(Role.POLICE_HEAD)).thenReturn(List.of(head));

        Case submitted = caseService.submitClosureRequest(7L,
                new CaseClosureRequest("Investigation summary with enough detail.",
                        "Final findings with enough detail to review."),
                detective);

        assertEquals(Case.CaseStatus.PENDING_CLOSURE_REVIEW, submitted.getStatus());
        assertEquals("Investigation summary with enough detail.", submitted.getClosureRequestSummary());
        verify(emailService).sendNotificationEmail(
                eq("head@example.com"), eq("Police Head"),
                eq("Case closure request awaiting review"),
                eq("Case closure request awaiting review"),
                org.mockito.ArgumentMatchers.contains("CASE-7"));

        Case approved = caseService.reviewClosureRequest(7L,
                new CaseClosureReviewRequest(true, "Evidence reviewed."), head);
        assertEquals(Case.CaseStatus.CLOSED_SOLVED, approved.getStatus());
        assertEquals(true, approved.getClosureReviewApproved());
        assertSame(head, approved.getClosureReviewedBy());
    }

    @Test
    void closureRequestCanOnlyBeSubmittedByAssignedDetective() {
        User detective = user(2L, Role.DETECTIVE);
        Case caseEntity = new Case();
        caseEntity.setId(7L);
        caseEntity.setAssignedDetective(user(4L, Role.DETECTIVE));
        when(caseRepository.findById(7L)).thenReturn(Optional.of(caseEntity));

        assertThrows(ValidationException.class, () -> caseService.submitClosureRequest(7L,
                new CaseClosureRequest("Investigation summary with enough detail.",
                        "Final findings with enough detail to review."),
                detective));
    }

    @Test
    void detectiveCaseStatusUpdatesAreReflectedInTheCitizenReport() {
        User detective = user(2L, Role.DETECTIVE);
        Case caseEntity = new Case();
        caseEntity.setId(7L);
        caseEntity.setCaseNumber("CASE-7");
        caseEntity.setAssignedDetective(detective);
        caseEntity.setStatus(Case.CaseStatus.OPEN);
        CrimeReport report = new CrimeReport();
        report.setCaseNumber("RPT-7");
        report.setReporterName("Citizen");
        report.setReporterEmail("citizen@example.com");
        report.setStatus(CrimeReport.ReportStatus.ASSIGNED);
        caseEntity.setRelatedCrimeReport(report);
        when(caseRepository.findById(7L)).thenReturn(Optional.of(caseEntity));
        when(caseRepository.save(caseEntity)).thenReturn(caseEntity);
        when(crimeReportRepository.save(report)).thenReturn(report);

        caseService.updateCaseStatus(7L, Case.CaseStatus.UNDER_INVESTIGATION, detective);

        assertEquals(CrimeReport.ReportStatus.INVESTIGATING, report.getStatus());
        verify(crimeReportRepository).save(report);
        verify(emailService).sendNotificationEmail(
                eq("citizen@example.com"), eq("Citizen"),
                eq("Crime report update - RPT-7"), eq("Crime report update"),
                org.mockito.ArgumentMatchers.contains("INVESTIGATING"));
    }

    @Test
    void courtSubmissionIsReflectedAsPendingCourtOnTheCitizenReport() {
        Case caseEntity = new Case();
        caseEntity.setStatus(Case.CaseStatus.PENDING_COURT);
        CrimeReport report = new CrimeReport();
        report.setCaseNumber("RPT-8");
        report.setReporterName("Citizen");
        report.setReporterEmail("citizen@example.com");
        report.setStatus(CrimeReport.ReportStatus.INVESTIGATING);
        caseEntity.setRelatedCrimeReport(report);
        when(crimeReportRepository.save(report)).thenReturn(report);

        caseService.syncRelatedCrimeReportStatus(caseEntity);

        assertEquals(CrimeReport.ReportStatus.PENDING_COURT, report.getStatus());
        verify(emailService).sendNotificationEmail(
                eq("citizen@example.com"), eq("Citizen"),
                eq("Crime report update - RPT-8"), eq("Crime report update"),
                org.mockito.ArgumentMatchers.contains("PENDING COURT"));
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
