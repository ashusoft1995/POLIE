package et.gov.police.service;

import et.gov.police.dto.CourtReferralRequest;
import et.gov.police.model.Case;
import et.gov.police.model.CourtReferral;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.CaseRepository;
import et.gov.police.repository.CourtReferralRepository;
import et.gov.police.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourtReferralServiceTest {
    @Mock
    private CourtReferralRepository courtReferralRepository;
    @Mock
    private CaseRepository caseRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private EmailService emailService;

    @Test
    void submittingReferralNotifiesActivePoliceHeads() {
        User detective = new User();
        detective.setId(2L);
        detective.setRole(Role.DETECTIVE);
        detective.setEnabled(true);
        detective.setFullName("Detective Example");
        detective.setEmail("detective@example.com");

        User head = new User();
        head.setId(3L);
        head.setRole(Role.POLICE_HEAD);
        head.setEnabled(true);
        head.setFullName("Police Head");
        head.setEmail("head@example.com");

        User disabledHead = new User();
        disabledHead.setRole(Role.POLICE_HEAD);
        disabledHead.setEnabled(false);
        disabledHead.setFullName("Disabled Head");
        disabledHead.setEmail("disabled@example.com");

        Case caseEntity = new Case();
        caseEntity.setId(7L);
        caseEntity.setCaseNumber("CASE-7");
        caseEntity.setTitle("Example case");
        caseEntity.setAssignedDetective(detective);
        caseEntity.setStatus(Case.CaseStatus.UNDER_INVESTIGATION);

        when(userRepository.findById(2L)).thenReturn(Optional.of(detective));
        when(userRepository.findByRole(Role.POLICE_HEAD)).thenReturn(List.of(head, disabledHead));
        when(caseRepository.findById(7L)).thenReturn(Optional.of(caseEntity));
        when(courtReferralRepository.existsByCaseEntity(caseEntity)).thenReturn(false);
        when(courtReferralRepository.save(any(CourtReferral.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CourtReferralService service =
                new CourtReferralService(courtReferralRepository, caseRepository, userRepository);
        ReflectionTestUtils.setField(service, "emailService", emailService);

        CourtReferralRequest request = new CourtReferralRequest();
        request.setCaseId(7L);
        request.setInvestigationSummary("Investigation summary with sufficient detail.");
        CourtReferral result = service.submitReferral(request, detective.getId());

        assertEquals(CourtReferral.ReferralStatus.PENDING_APPROVAL, result.getStatus());
        verify(emailService).sendNotificationEmail(
                eq("head@example.com"), eq("Police Head"),
                eq("Court referral awaiting review"),
                eq("Court referral awaiting review"),
                org.mockito.ArgumentMatchers.contains("CASE-7"));
        verify(emailService).sendNotificationEmail(
                eq("detective@example.com"), eq("Detective Example"),
                eq("Court referral submitted"),
                eq("Court referral submitted"),
                org.mockito.ArgumentMatchers.contains(result.getReferralNumber()));
    }
}
