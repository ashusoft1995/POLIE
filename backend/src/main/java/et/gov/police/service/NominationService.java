package et.gov.police.service;

import et.gov.police.dto.NominationRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Nomination;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.NominationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@Transactional
public class NominationService {
    private final NominationRepository nominationRepository;
    @Autowired
    private EmailService emailService;

    public NominationService(NominationRepository nominationRepository) {
        this.nominationRepository = nominationRepository;
    }

    public Nomination submitNomination(NominationRequest request) {
        return submitNomination(request, null);
    }

    public Nomination submitNomination(NominationRequest request, User submittedBy) {
        validateRequest(request);
        Nomination nomination = new Nomination();
        nomination.setSubmittedBy(submittedBy);
        nomination.setCitizenNumber(submittedBy == null ? null : submittedBy.getCitizenNumber());
        nomination.setNominatorName(submittedBy == null || isBlank(submittedBy.getFullName())
                ? "Unlinked Citizen" : submittedBy.getFullName());
        nomination.setNominatorPhone(submittedBy == null ? "" : nullSafe(submittedBy.getPhone(), ""));
        nomination.setNominatorEmail(submittedBy == null ? null : submittedBy.getEmail());
        nomination.setOfficerName(request.getOfficerName().trim());
        nomination.setOfficerBadgeNumber(request.getOfficerBadgeNumber());
        nomination.setDepartment(request.getDepartment().trim());
        nomination.setCategory(parseCategory(request.getCategory()));
        nomination.setReason(request.getReason().trim());
        nomination.setIncidentDate(request.getIncidentDate());
        nomination.setIncidentLocation(request.getIncidentLocation());
        nomination.setStatus(Nomination.NominationStatus.PENDING);
        nomination.setSubmittedAt(LocalDateTime.now());
        nomination.setNominationNumber("NOM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        Nomination saved = nominationRepository.save(nomination);
        notifyNominator(saved, "Officer nomination received",
                "Your nomination " + saved.getNominationNumber() + " was received and is pending review.");
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Nomination> getAllNominations() {
        return nominationRepository.findAllByOrderBySubmittedAtDesc();
    }

    @Transactional(readOnly = true)
    public Nomination getNominationById(Long id) {
        return nominationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Nomination not found."));
    }

    public Nomination updateStatus(
            Long id, Nomination.NominationStatus status, String notes, User reviewer) {
        if (status == null) {
            throw new ValidationException("A valid nomination status is required.");
        }
        if (reviewer == null || !reviewer.isEnabled()
                || (reviewer.getRole() != Role.POLICE_HEAD && reviewer.getRole() != Role.PREVENTIVE)) {
            throw new ValidationException("An active Preventive Officer or Police Head is required to review nominations.");
        }
        Nomination nomination = getNominationById(id);
        if (reviewer.getRole() == Role.PREVENTIVE) {
            if (nomination.getStatus() != Nomination.NominationStatus.PENDING
                    || status != Nomination.NominationStatus.UNDER_REVIEW) {
                throw new ValidationException("Preventive can only forward pending citizen nominations for Police Head review.");
            }
            nomination.setStatus(status);
            nomination.setReviewedBy(reviewer);
            nomination.setReviewedAt(LocalDateTime.now());
            if (notes != null && !notes.isBlank()) nomination.setReviewNotes(notes.trim());
            Nomination forwarded = nominationRepository.save(nomination);
            notifyNominator(forwarded, "Officer nomination update",
                    "Your nomination " + forwarded.getNominationNumber()
                            + " was reviewed and sent to the Police Head.");
            return forwarded;
        }
        if (nomination.getStatus() != Nomination.NominationStatus.UNDER_REVIEW
                || nomination.getReviewedBy() == null
                || nomination.getReviewedBy().getRole() != Role.PREVENTIVE) {
            throw new ValidationException("Only nominations reviewed by Preventive can receive a Police Head decision.");
        }
        boolean statusChanged = nomination.getStatus() != status;
        nomination.setStatus(status);
        nomination.setReviewedBy(reviewer);
        nomination.setReviewedAt(LocalDateTime.now());
        if (notes != null && !notes.isBlank()) {
            nomination.setReviewNotes(notes.trim());
        }
        Nomination saved = nominationRepository.save(nomination);
        if (statusChanged) {
            notifyNominator(saved, "Officer nomination update",
                    "Your nomination " + saved.getNominationNumber() + " status is "
                            + status.name().replace("_", " ") + ".");
        }
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Nomination> getNominationsByStatus(Nomination.NominationStatus status) {
        return nominationRepository.findByStatusOrderBySubmittedAtDesc(status);
    }

    @Transactional(readOnly = true)
    public Long countByStatus(Nomination.NominationStatus status) {
        return nominationRepository.countByStatus(status);
    }

    public void deleteNomination(Long id) {
        nominationRepository.delete(getNominationById(id));
    }

    private void notifyNominator(Nomination nomination, String title, String details) {
        if (emailService != null && nomination.getNominatorEmail() != null
                && !nomination.getNominatorEmail().isBlank()) {
            emailService.sendNotificationEmail(
                    nomination.getNominatorEmail(), nomination.getNominatorName(),
                    title, title, details);
        }
    }

    private void validateRequest(NominationRequest request) {
        if (request == null || isBlank(request.getOfficerName()) || isBlank(request.getDepartment())
                || isBlank(request.getReason()) || request.getIncidentDate() == null) {
            throw new ValidationException("Officer, department, reason, and incident date are required.");
        }
        parseCategory(request.getCategory());
    }

    private Nomination.NominationCategory parseCategory(String value) {
        try {
            return Nomination.NominationCategory.valueOf(
                    value.trim().replace(' ', '_').toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new ValidationException("A valid nomination category is required.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private String nullSafe(String value, String fallback) {
        return isBlank(value) ? fallback : value.trim();
    }
}
