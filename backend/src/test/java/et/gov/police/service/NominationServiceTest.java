package et.gov.police.service;

import et.gov.police.exception.ValidationException;
import et.gov.police.model.Nomination;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.NominationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NominationServiceTest {
    @Mock
    private NominationRepository nominationRepository;
    @Mock
    private EmailService emailService;
    @InjectMocks
    private NominationService nominationService;

    @Test
    void policeHeadCanReviewNominationAndNotifyCitizen() {
        User reviewer = user(2L, Role.POLICE_HEAD);
        Nomination nomination = nomination();
        nomination.setStatus(Nomination.NominationStatus.UNDER_REVIEW);
        when(nominationRepository.findById(7L)).thenReturn(Optional.of(nomination));
        when(nominationRepository.save(nomination)).thenReturn(nomination);

        Nomination updated = nominationService.updateStatus(
                7L, Nomination.NominationStatus.APPROVED, "Outstanding service.", reviewer);

        assertEquals(Nomination.NominationStatus.APPROVED, updated.getStatus());
        assertSame(reviewer, updated.getReviewedBy());
        assertEquals("Outstanding service.", updated.getReviewNotes());
        verify(nominationRepository).save(nomination);
        verify(emailService).sendNotificationEmail(
                "citizen@example.com", "Citizen", "Officer nomination update",
                "Officer nomination update", "Your nomination NOM-7 status is APPROVED.");
    }

    @Test
    void preventiveCanForwardPendingNominationToPoliceHead() {
        User reviewer = user(4L, Role.PREVENTIVE);
        Nomination nomination = nomination();
        when(nominationRepository.findById(7L)).thenReturn(Optional.of(nomination));
        when(nominationRepository.save(nomination)).thenReturn(nomination);

        Nomination updated = nominationService.updateStatus(
                7L, Nomination.NominationStatus.UNDER_REVIEW, "Verified service details.", reviewer);

        assertEquals(Nomination.NominationStatus.UNDER_REVIEW, updated.getStatus());
        assertSame(reviewer, updated.getReviewedBy());
        verify(nominationRepository).save(nomination);
        verify(emailService).sendNotificationEmail(
                "citizen@example.com", "Citizen", "Officer nomination update",
                "Officer nomination update", "Your nomination NOM-7 status is UNDER REVIEW.");
    }

    @Test
    void policeHeadCannotReviewNominationBeforePreventiveForwardsIt() {
        User reviewer = user(2L, Role.POLICE_HEAD);
        Nomination nomination = nomination();
        when(nominationRepository.findById(7L)).thenReturn(Optional.of(nomination));

        assertThrows(ValidationException.class, () -> nominationService.updateStatus(
                7L, Nomination.NominationStatus.APPROVED, null, reviewer));
    }

    @Test
    void nonHeadCannotReviewNomination() {
        User detective = user(3L, Role.DETECTIVE);

        assertThrows(ValidationException.class, () -> nominationService.updateStatus(
                7L, Nomination.NominationStatus.APPROVED, null, detective));
        verifyNoInteractions(nominationRepository, emailService);
    }

    private Nomination nomination() {
        Nomination nomination = new Nomination();
        nomination.setNominationNumber("NOM-7");
        nomination.setNominatorName("Citizen");
        nomination.setNominatorEmail("citizen@example.com");
        nomination.setStatus(Nomination.NominationStatus.PENDING);
        return nomination;
    }

    private User user(Long id, Role role) {
        User user = new User();
        user.setId(id);
        user.setRole(role);
        user.setEnabled(true);
        return user;
    }
}
