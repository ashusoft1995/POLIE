package et.gov.police.service;

import et.gov.police.dto.ApproveReferralRequest;
import et.gov.police.dto.CourtReferralRequest;
import et.gov.police.dto.CourtSubmissionRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Case;
import et.gov.police.model.CourtReferral;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.CaseRepository;
import et.gov.police.repository.CourtReferralRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;

@Service
@Transactional
public class CourtReferralService {
    private final CourtReferralRepository courtReferralRepository;
    private final CaseRepository caseRepository;
    private final UserRepository userRepository;
    @Autowired
    private CaseService caseService;
    @Autowired
    private EmailService emailService;

    public CourtReferralService(
            CourtReferralRepository courtReferralRepository,
            CaseRepository caseRepository,
            UserRepository userRepository) {
        this.courtReferralRepository = courtReferralRepository;
        this.caseRepository = caseRepository;
        this.userRepository = userRepository;
    }

    public CourtReferral submitReferral(CourtReferralRequest request, Long detectiveId) {
        if (request == null || request.getCaseId() == null
                || request.getInvestigationSummary() == null
                || request.getInvestigationSummary().isBlank()) {
            throw new ValidationException("Case and investigation summary are required.");
        }
        User detective = getActiveUser(detectiveId, Role.DETECTIVE);
        Case caseEntity = caseRepository.findById(request.getCaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Case not found."));
        if (caseEntity.getAssignedDetective() == null
                || !caseEntity.getAssignedDetective().getId().equals(detective.getId())) {
            throw new ValidationException("Only the detective assigned to this case can request a court referral.");
        }
        if (caseEntity.getStatus() != Case.CaseStatus.UNDER_INVESTIGATION
                && caseEntity.getStatus() != Case.CaseStatus.PENDING_EVIDENCE) {
            throw new ValidationException("Only cases under investigation can be referred to court.");
        }
        if (courtReferralRepository.existsByCaseEntity(caseEntity)) {
            throw new ValidationException("A court referral already exists for this case.");
        }

        CourtReferral referral = new CourtReferral();
        referral.setReferralNumber("CR-" + Year.now() + "-"
                + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        referral.setCaseEntity(caseEntity);
        referral.setSubmittedByDetective(detective);
        referral.setInvestigationSummary(request.getInvestigationSummary().trim());
        referral.setRecommendedCharges(request.getRecommendedCharges());
        referral.setWitnessDetails(request.getWitnessDetails());
        referral.setEvidenceSummary(request.getEvidenceSummary());
        referral.setSubmittedAt(LocalDateTime.now());
        referral.setStatus(CourtReferral.ReferralStatus.PENDING_APPROVAL);
        CourtReferral saved = courtReferralRepository.save(referral);
        notifyDetective(saved, "Court referral submitted",
                "Referral " + saved.getReferralNumber() + " was submitted for Police Head approval.");
        notifyPoliceHeads(
                "Court referral awaiting review",
                "Detective " + detective.getFullName() + " submitted referral "
                        + saved.getReferralNumber() + " for case "
                        + caseEntity.getCaseNumber() + " (" + caseEntity.getTitle() + ").");
        return saved;
    }

    public CourtReferral approveReferral(Long id, ApproveReferralRequest request, Long headId) {
        if (request == null) {
            throw new ValidationException("Referral decision is required.");
        }
        if (isBlank(request.getHeadRemarks())
                || (!request.isApproved() && isBlank(request.getRejectionReason()))) {
            throw new ValidationException("Remarks are required; rejected referrals also need a rejection reason.");
        }
        User head = getActiveUser(headId, Role.POLICE_HEAD);
        CourtReferral referral = getReferralById(id);
        if (referral.getStatus() != CourtReferral.ReferralStatus.PENDING_APPROVAL
                && referral.getStatus() != CourtReferral.ReferralStatus.RETURNED_FOR_REVISION) {
            throw new ValidationException("Only pending referrals can be reviewed.");
        }

        referral.setApprovedByHead(head);
        referral.setHeadRemarks(request.getHeadRemarks());
        if (request.isApproved()) {
            referral.setStatus(CourtReferral.ReferralStatus.APPROVED);
            referral.setApprovedAt(LocalDateTime.now());
            referral.setRejectionReason(null);
            referral.setRejectedAt(null);
        } else {
            referral.setStatus(CourtReferral.ReferralStatus.REJECTED);
            referral.setRejectionReason(request.getRejectionReason());
            referral.setRejectedAt(LocalDateTime.now());
        }
        CourtReferral saved = courtReferralRepository.save(referral);
        notifyDetective(saved, request.isApproved() ? "Court referral approved" : "Court referral rejected",
                "Referral " + saved.getReferralNumber() + " is "
                        + saved.getStatus().name().replace("_", " ").toLowerCase(Locale.ROOT) + ".");
        return saved;
    }

    private void notifyDetective(CourtReferral referral, String title, String details) {
        if (emailService != null && referral.getSubmittedByDetective() != null
                && referral.getSubmittedByDetective().getEmail() != null) {
            emailService.sendNotificationEmail(
                    referral.getSubmittedByDetective().getEmail(),
                    referral.getSubmittedByDetective().getFullName(),
                    title, title, details);
        }
    }

    private void notifyPoliceHeads(String title, String details) {
        if (emailService == null) {
            return;
        }
        userRepository.findByRole(Role.POLICE_HEAD).stream()
                .filter(User::isEnabled)
                .filter(head -> head.getEmail() != null && !head.getEmail().isBlank())
                .forEach(head -> emailService.sendNotificationEmail(
                        head.getEmail(), head.getFullName(), title, title, details));
    }

    public CourtReferral recordCourtSubmission(Long id, CourtSubmissionRequest request) {
        if (request == null || isBlank(request.getCourtSubmissionReceipt())
                || isBlank(request.getSubmittedByOfficerName())
                || isBlank(request.getSubmittedByOfficerBadge())
                || isBlank(request.getCourtName())) {
            throw new ValidationException("Court, receipt, and submitting officer details are required.");
        }
        CourtReferral referral = getReferralById(id);
        if (referral.getStatus() != CourtReferral.ReferralStatus.APPROVED) {
            throw new ValidationException("Only an approved referral can be submitted to court.");
        }

        referral.setCourtSubmissionReceipt(request.getCourtSubmissionReceipt().trim());
        referral.setSubmittedByOfficerName(request.getSubmittedByOfficerName().trim());
        referral.setSubmittedByOfficerBadge(request.getSubmittedByOfficerBadge().trim());
        referral.setCourtName(request.getCourtName().trim());
        referral.setSentToCourtAt(LocalDateTime.now());
        referral.setStatus(CourtReferral.ReferralStatus.SENT_TO_COURT);
        referral.getCaseEntity().setStatus(Case.CaseStatus.PENDING_COURT);
        Case caseEntity = caseRepository.save(referral.getCaseEntity());
        caseService.syncRelatedCrimeReportStatus(caseEntity);
        return courtReferralRepository.save(referral);
    }

    @Transactional(readOnly = true)
    public List<CourtReferral> getAllReferrals() {
        return courtReferralRepository.findAllOrderBySubmittedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<CourtReferral> getReferralsByStatus(CourtReferral.ReferralStatus status) {
        return courtReferralRepository.findByStatus(status);
    }

    @Transactional(readOnly = true)
    public List<CourtReferral> getReferralsByDetective(Long detectiveId) {
        return courtReferralRepository.findByDetectiveId(detectiveId);
    }

    @Transactional(readOnly = true)
    public CourtReferral getReferralById(Long id) {
        return courtReferralRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Court referral not found."));
    }

    private User getActiveUser(Long id, Role role) {
        if (id == null) {
            throw new ValidationException("User id is required.");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getRole() != role || !user.isEnabled()) {
            throw new ValidationException("User does not have the required active role.");
        }
        return user;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
