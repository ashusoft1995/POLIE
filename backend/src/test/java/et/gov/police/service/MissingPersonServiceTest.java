package et.gov.police.service;

import et.gov.police.exception.ValidationException;
import et.gov.police.model.MissingPerson;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.MissingPersonRepository;
import et.gov.police.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MissingPersonServiceTest {
    @Mock
    private MissingPersonRepository missingPersonRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private EmailService emailService;
    @InjectMocks
    private MissingPersonService missingPersonService;

    @Test
    void policeHeadAssignsActiveDetectiveAndNotifiesReporter() {
        User head = user(1L, Role.POLICE_HEAD);
        User detective = user(2L, Role.DETECTIVE);
        detective.setFullName("Detective Example");
        MissingPerson report = report();
        report.setStatus(MissingPerson.ReportStatus.REVIEWED);
        when(missingPersonRepository.findById(7L)).thenReturn(Optional.of(report));
        when(userRepository.findById(2L)).thenReturn(Optional.of(detective));
        when(missingPersonRepository.save(report)).thenReturn(report);

        MissingPerson assigned = missingPersonService.assignOfficer(7L, 2L, head);

        assertSame(detective, assigned.getAssignedOfficer());
        assertEquals(MissingPerson.ReportStatus.UNDER_INVESTIGATION, assigned.getStatus());
        verify(emailService).sendNotificationEmail(
                "citizen@example.com", "Citizen", "Missing person report update",
                "Missing person report update",
                "Your report MIS-7 was assigned to Detective Detective Example for investigation.");
    }

    @Test
    void preventiveCanReviewNewReportBeforePoliceHeadAssignment() {
        User preventive = user(4L, Role.PREVENTIVE);
        MissingPerson report = report();
        when(missingPersonRepository.findById(7L)).thenReturn(Optional.of(report));
        when(missingPersonRepository.save(report)).thenReturn(report);

        MissingPerson reviewed = missingPersonService.updateStatus(
                7L, MissingPerson.ReportStatus.REVIEWED, null, preventive);

        assertEquals(MissingPerson.ReportStatus.REVIEWED, reviewed.getStatus());
        verify(missingPersonRepository).save(report);
    }

    @Test
    void policeHeadCannotSkipPreventiveReviewForNewReport() {
        User head = user(1L, Role.POLICE_HEAD);
        MissingPerson report = report();
        when(missingPersonRepository.findById(7L)).thenReturn(Optional.of(report));

        assertThrows(ValidationException.class, () -> missingPersonService.updateStatus(
                7L, MissingPerson.ReportStatus.REVIEWED, null, head));
        verify(missingPersonRepository, org.mockito.Mockito.never()).save(any());
        verifyNoInteractions(emailService);
    }

    @Test
    void assignedDetectiveCanUpdateStatusAndNotifyReporter() {
        User detective = user(2L, Role.DETECTIVE);
        MissingPerson report = report();
        report.setAssignedOfficer(detective);
        report.setStatus(MissingPerson.ReportStatus.UNDER_INVESTIGATION);
        when(missingPersonRepository.findById(7L)).thenReturn(Optional.of(report));
        when(missingPersonRepository.save(report)).thenReturn(report);

        MissingPerson updated = missingPersonService.updateStatus(
                7L, MissingPerson.ReportStatus.FOUND_SAFE, "Person located.", detective);

        assertEquals(MissingPerson.ReportStatus.FOUND_SAFE, updated.getStatus());
        assertEquals("Person located.", updated.getInvestigationNotes());
        verify(emailService).sendNotificationEmail(
                "citizen@example.com", "Citizen", "Missing person report update",
                "Missing person report update", "Your report MIS-7 status is FOUND SAFE.");
    }

    @Test
    void detectiveCannotUpdateAReportAssignedToAnotherOfficer() {
        User detective = user(2L, Role.DETECTIVE);
        MissingPerson report = report();
        report.setAssignedOfficer(user(3L, Role.DETECTIVE));
        when(missingPersonRepository.findById(7L)).thenReturn(Optional.of(report));

        assertThrows(ValidationException.class, () -> missingPersonService.updateStatus(
                7L, MissingPerson.ReportStatus.FOUND_SAFE, null, detective));
        verify(missingPersonRepository, org.mockito.Mockito.never()).save(any());
        verifyNoInteractions(emailService);
    }

    @Test
    void detectiveCannotViewAnotherDetectivesAssignedReports() {
        User detective = user(2L, Role.DETECTIVE);

        assertThrows(ValidationException.class,
                () -> missingPersonService.getOfficerReports(3L, detective));
        verifyNoInteractions(userRepository, missingPersonRepository);
    }

    private MissingPerson report() {
        MissingPerson report = new MissingPerson();
        report.setCaseNumber("MIS-7");
        report.setReporterName("Citizen");
        report.setReporterEmail("citizen@example.com");
        report.setStatus(MissingPerson.ReportStatus.ACTIVE);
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
