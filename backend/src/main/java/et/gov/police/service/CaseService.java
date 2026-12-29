package et.gov.police.service;

import et.gov.police.dto.CaseRequest;
import et.gov.police.dto.CaseClosureRequest;
import et.gov.police.dto.CaseClosureReviewRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Case;
import et.gov.police.model.CrimeReport;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.CaseRepository;
import et.gov.police.repository.CrimeReportRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;

@Service
@Transactional
public class CaseService {
    private final CaseRepository caseRepository;
    private final CrimeReportRepository crimeReportRepository;
    private final UserRepository userRepository;
    @Autowired
    private EmailService emailService;

    public CaseService(
            CaseRepository caseRepository,
            CrimeReportRepository crimeReportRepository,
            UserRepository userRepository) {
        this.caseRepository = caseRepository;
        this.crimeReportRepository = crimeReportRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<Case> getAllCases() {
        return caseRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Case getCaseById(Long id) {
        return caseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found"));
    }

    @Transactional(readOnly = true)
    public Case getCaseByCaseNumber(String caseNumber) {
        return caseRepository.findByCaseNumber(caseNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found"));
    }

    @Transactional(readOnly = true)
    public List<Case> getCasesByDetective(Long detectiveId) {
        User detective = getDetective(detectiveId);
        return caseRepository.findByAssignedDetectiveOrderByCreatedAtDesc(detective);
    }

    @Transactional(readOnly = true)
    public List<Case> getCasesByStatus(Case.CaseStatus status) {
        return caseRepository.findByStatusOrderByCreatedAtDesc(status);
    }

    public Case createCase(CaseRequest request, Long createdById) {
        validateCaseRequest(request);
        User detective = getDetective(request.getAssignedDetectiveId());
        User createdBy = userRepository.findById(createdById)
                .orElseThrow(() -> new ResourceNotFoundException("Creating officer not found"));
        if (createdBy.getRole() != Role.POLICE_HEAD || !createdBy.isEnabled()) {
            throw new ValidationException("Only an active Police Head can assign a case to a detective.");
        }
        Case.CaseType caseType = parseEnum(
                request.getCaseType(), Case.CaseType.class, "Invalid case type");
        Case.CasePriority priority = request.getPriority() == null || request.getPriority().isBlank()
                ? Case.CasePriority.MEDIUM
                : parseEnum(request.getPriority(), Case.CasePriority.class, "Invalid case priority");
        LocalDateTime incidentDate = parseIncidentDate(request.getIncidentDate());
        LocalDateTime now = LocalDateTime.now();

        CrimeReport report = null;
        if (request.getCrimeReportId() != null) {
            report = crimeReportRepository.findById(request.getCrimeReportId())
                    .orElseThrow(() -> new ResourceNotFoundException("Crime report not found"));
            if (report.getStatus() == CrimeReport.ReportStatus.REJECTED
                    || report.getStatus() == CrimeReport.ReportStatus.CLOSED
                    || report.getStatus() == CrimeReport.ReportStatus.RESOLVED) {
                throw new ValidationException("A closed or rejected report cannot be forwarded.");
            }

            var existingCase = caseRepository.findByRelatedCrimeReport(report);
            if (existingCase.isPresent()) {
                Case caseEntity = existingCase.get();
                caseEntity.setAssignedDetective(detective);
                caseEntity.setAssignedAt(now);
                updateReportAssignment(report, detective, now);
                Case reassigned = caseRepository.save(caseEntity);
                notifyDetective(reassigned, "Case reassigned",
                        "Case " + reassigned.getCaseNumber() + " was reassigned to you.");
                return reassigned;
            }
            if (report.getStatus() != CrimeReport.ReportStatus.UNDER_REVIEW) {
                throw new ValidationException("Preventive must review the crime report before it can be assigned.");
            }
        }

        Case caseEntity = new Case();
        caseEntity.setCaseNumber("CASE-" + UUID.randomUUID().toString().toUpperCase(Locale.ROOT));
        caseEntity.setTitle(request.getTitle().trim());
        caseEntity.setCaseType(caseType);
        caseEntity.setDescription(request.getDescription().trim());
        caseEntity.setPriority(priority);
        caseEntity.setStatus(Case.CaseStatus.OPEN);
        caseEntity.setAssignedDetective(detective);
        caseEntity.setCreatedBy(createdBy);
        caseEntity.setCreatedAt(now);
        caseEntity.setAssignedAt(now);
        caseEntity.setLocation(request.getLocation().trim());
        caseEntity.setIncidentDate(incidentDate);
        if (report != null) {
            caseEntity.setRelatedCrimeReport(report);
            updateReportAssignment(report, detective, now);
        }

        Case saved = caseRepository.save(caseEntity);
        notifyDetective(saved, "New case assigned",
                "Case " + saved.getCaseNumber() + " was assigned to you.");
        return saved;
    }

    public Case updateCaseStatus(Long id, Case.CaseStatus status, User updatedBy) {
        if (status == null) {
            throw new ValidationException("A valid case status is required.");
        }
        if (status == Case.CaseStatus.PENDING_CLOSURE_REVIEW
                || status == Case.CaseStatus.CLOSED_SOLVED
                || status == Case.CaseStatus.CLOSED_UNSOLVED) {
            throw new ValidationException("This case status can only be set through the closure review workflow.");
        }
        Case caseEntity = getCaseById(id);
        if (updatedBy == null || !updatedBy.isEnabled()) {
            throw new ValidationException("An active Police Head or assigned Detective is required.");
        }
        if (updatedBy.getRole() == Role.DETECTIVE
                && (caseEntity.getAssignedDetective() == null
                || !caseEntity.getAssignedDetective().getId().equals(updatedBy.getId()))) {
            throw new ValidationException("Only the assigned detective can update this case.");
        }
        if (updatedBy.getRole() != Role.DETECTIVE && updatedBy.getRole() != Role.POLICE_HEAD) {
            throw new ValidationException("Only an active Police Head or assigned Detective can update this case.");
        }
        caseEntity.setStatus(status);
        Case saved = caseRepository.save(caseEntity);
        syncRelatedCrimeReportStatus(saved);
        notifyDetective(saved, "Case status update",
                "Case " + saved.getCaseNumber() + " status is " + status.name().replace("_", " ") + ".");
        return saved;
    }

    public void syncRelatedCrimeReportStatus(Case caseEntity) {
        if (caseEntity == null || caseEntity.getRelatedCrimeReport() == null) {
            return;
        }
        CrimeReport report = caseEntity.getRelatedCrimeReport();
        CrimeReport.ReportStatus reportStatus = switch (caseEntity.getStatus()) {
            case OPEN -> CrimeReport.ReportStatus.ASSIGNED;
            case UNDER_INVESTIGATION, PENDING_EVIDENCE, PENDING_CLOSURE_REVIEW, SUSPENDED ->
                    CrimeReport.ReportStatus.INVESTIGATING;
            case PENDING_COURT -> CrimeReport.ReportStatus.PENDING_COURT;
            case CLOSED_SOLVED -> CrimeReport.ReportStatus.RESOLVED;
            case CLOSED_UNSOLVED -> CrimeReport.ReportStatus.CLOSED;
        };
        if (report.getStatus() != reportStatus) {
            report.setStatus(reportStatus);
            crimeReportRepository.save(report);
            notifyCrimeReportSubmitter(report,
                    "Your report " + report.getCaseNumber() + " status is now "
                            + reportStatus.name().replace("_", " ") + ".");
        }
    }

    private void notifyDetective(Case caseEntity, String title, String details) {
        if (emailService != null && caseEntity.getAssignedDetective() != null
                && caseEntity.getAssignedDetective().getEmail() != null) {
            emailService.sendNotificationEmail(
                    caseEntity.getAssignedDetective().getEmail(),
                    caseEntity.getAssignedDetective().getFullName(),
                    title, title, details);
        }
    }

    public Case updateInvestigationNotes(Long id, String notes) {
        Case caseEntity = getCaseById(id);
        caseEntity.setInvestigationNotes(notes);
        return caseRepository.save(caseEntity);
    }

    public Case closeCase(Long id, Case.CaseStatus status, String closureNotes, User reviewer) {
        if (status != Case.CaseStatus.CLOSED_SOLVED && status != Case.CaseStatus.CLOSED_UNSOLVED) {
            throw new ValidationException("Case status must be CLOSED_SOLVED or CLOSED_UNSOLVED.");
        }
        Case caseEntity = getCaseById(id);
        if (caseEntity.getStatus() != Case.CaseStatus.PENDING_CLOSURE_REVIEW) {
            throw new ValidationException("Only a pending closure request can be approved.");
        }
        caseEntity.setStatus(status);
        caseEntity.setClosureNotes(closureNotes);
        LocalDateTime reviewedAt = LocalDateTime.now();
        caseEntity.setClosedAt(reviewedAt);
        caseEntity.setClosureReviewApproved(true);
        caseEntity.setClosureReviewedAt(reviewedAt);
        caseEntity.setClosureReviewedBy(reviewer);
        caseEntity.setClosureReviewRemarks(closureNotes);
        Case saved = caseRepository.save(caseEntity);
        syncRelatedCrimeReportStatus(saved);
        return saved;
    }

    public Case submitClosureRequest(Long id, CaseClosureRequest request, User detective) {
        if (request == null || request.summary() == null || request.summary().trim().length() < 20
                || request.finalFindings() == null || request.finalFindings().trim().length() < 20) {
            throw new ValidationException("A summary and final findings of at least 20 characters are required.");
        }
        if (detective.getRole() != Role.DETECTIVE || !detective.isEnabled()) {
            throw new ValidationException("Only an active detective can request case closure.");
        }

        Case caseEntity = getCaseById(id);
        if (caseEntity.getAssignedDetective() == null
                || !caseEntity.getAssignedDetective().getId().equals(detective.getId())) {
            throw new ValidationException("Only the assigned detective can request closure for this case.");
        }
        if (caseEntity.getStatus() == Case.CaseStatus.PENDING_CLOSURE_REVIEW
                || caseEntity.getStatus() == Case.CaseStatus.PENDING_COURT
                || caseEntity.getStatus() == Case.CaseStatus.CLOSED_SOLVED
                || caseEntity.getStatus() == Case.CaseStatus.CLOSED_UNSOLVED
                || caseEntity.getStatus() == Case.CaseStatus.SUSPENDED) {
            throw new ValidationException("This case cannot be submitted for closure in its current status.");
        }

        caseEntity.setClosureRequestSummary(request.summary().trim());
        caseEntity.setClosureRequestFindings(request.finalFindings().trim());
        caseEntity.setClosureRequestedAt(LocalDateTime.now());
        caseEntity.setClosureReviewedAt(null);
        caseEntity.setClosureReviewApproved(null);
        caseEntity.setClosureReviewedBy(null);
        caseEntity.setClosureReviewRemarks(null);
        caseEntity.setClosureNotes(null);
        caseEntity.setStatus(Case.CaseStatus.PENDING_CLOSURE_REVIEW);
        Case saved = caseRepository.save(caseEntity);
        syncRelatedCrimeReportStatus(saved);
        notifyPoliceHeads(
                "Case closure request awaiting review",
                "Detective " + detective.getFullName() + " requested closure for case "
                        + saved.getCaseNumber() + " (" + saved.getTitle() + ").");
        return saved;
    }

    public Case reviewClosureRequest(Long id, CaseClosureReviewRequest request, User reviewer) {
        if (request == null || request.approved() == null) {
            throw new ValidationException("A closure decision is required.");
        }
        if (!request.approved() && (request.remarks() == null || request.remarks().isBlank())) {
            throw new ValidationException("A reason is required when rejecting a closure request.");
        }
        if (reviewer.getRole() != Role.POLICE_HEAD || !reviewer.isEnabled()) {
            throw new ValidationException("Only an active Police Head can review closure requests.");
        }

        Case caseEntity = getCaseById(id);
        if (caseEntity.getStatus() != Case.CaseStatus.PENDING_CLOSURE_REVIEW) {
            throw new ValidationException("Only pending closure requests can be reviewed.");
        }

        LocalDateTime reviewedAt = LocalDateTime.now();
        caseEntity.setClosureReviewApproved(request.approved());
        caseEntity.setClosureReviewedAt(reviewedAt);
        caseEntity.setClosureReviewedBy(reviewer);
        caseEntity.setClosureReviewRemarks(request.remarks() == null || request.remarks().isBlank()
                ? null
                : request.remarks().trim());
        if (request.approved()) {
            caseEntity.setStatus(Case.CaseStatus.CLOSED_SOLVED);
            caseEntity.setClosedAt(reviewedAt);
            caseEntity.setClosureNotes(request.remarks() == null || request.remarks().isBlank()
                    ? null
                    : request.remarks().trim());
        } else {
            caseEntity.setStatus(Case.CaseStatus.UNDER_INVESTIGATION);
            caseEntity.setClosedAt(null);
            caseEntity.setClosureNotes(request.remarks().trim());
        }
        Case saved = caseRepository.save(caseEntity);
        syncRelatedCrimeReportStatus(saved);
        return saved;
    }

    @Transactional(readOnly = true)
    public Long countByStatus(Case.CaseStatus status) {
        return caseRepository.countByStatus(status);
    }

    private User getDetective(Long detectiveId) {
        if (detectiveId == null) {
            throw new ValidationException("A detective must be assigned.");
        }
        User detective = userRepository.findById(detectiveId)
                .orElseThrow(() -> new ResourceNotFoundException("Detective not found"));
        if (detective.getRole() != Role.DETECTIVE || !detective.isEnabled()) {
            throw new ValidationException("The selected user is not an active detective.");
        }
        return detective;
    }

    private void updateReportAssignment(CrimeReport report, User detective, LocalDateTime now) {
        report.setStatus(CrimeReport.ReportStatus.ASSIGNED);
        report.setAssignedOfficer(detective);
        report.setAssignedAt(now);
        crimeReportRepository.save(report);
        notifyCrimeReportSubmitter(report,
                "Your report " + report.getCaseNumber() + " was assigned to Detective "
                        + detective.getFullName() + ".");
    }

    private void notifyCrimeReportSubmitter(CrimeReport report, String details) {
        if (emailService != null && report.getReporterEmail() != null && !report.getReporterEmail().isBlank()) {
            emailService.sendNotificationEmail(
                    report.getReporterEmail(), report.getReporterName(),
                    "Crime report update - " + report.getCaseNumber(),
                    "Crime report update", details);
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

    private void validateCaseRequest(CaseRequest request) {
        if (request == null) {
            throw new ValidationException("Case details are required.");
        }
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new ValidationException("Case title is required.");
        }
        if (request.getDescription() == null || request.getDescription().isBlank()) {
            throw new ValidationException("Case description is required.");
        }
        if (request.getLocation() == null || request.getLocation().isBlank()) {
            throw new ValidationException("Case location is required.");
        }
        if (request.getCaseType() == null || request.getCaseType().isBlank()) {
            throw new ValidationException("Case type is required.");
        }
        if (request.getAssignedDetectiveId() == null) {
            throw new ValidationException("A detective must be assigned.");
        }
    }

    private LocalDateTime parseIncidentDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return value.contains("T")
                    ? LocalDateTime.parse(value)
                    : LocalDate.parse(value).atStartOfDay();
        } catch (DateTimeParseException e) {
            throw new ValidationException("Incident date must be an ISO date or date-time.");
        }
    }

    private <T extends Enum<T>> T parseEnum(String value, Class<T> enumType, String message) {
        try {
            return Enum.valueOf(enumType, value.trim().replace(' ', '_').toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ValidationException(message);
        }
    }
}
