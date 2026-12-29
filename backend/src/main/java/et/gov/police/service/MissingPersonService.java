package et.gov.police.service;

import et.gov.police.dto.MissingPersonRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.MissingPerson;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.MissingPersonRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;

@Service
@Transactional
public class MissingPersonService {
    private final MissingPersonRepository missingPersonRepository;
    private final UserRepository userRepository;
    @Autowired
    private EmailService emailService;

    public MissingPersonService(MissingPersonRepository missingPersonRepository, UserRepository userRepository) {
        this.missingPersonRepository = missingPersonRepository;
        this.userRepository = userRepository;
    }

    public MissingPerson submitReport(MissingPersonRequest request) {
        return submitReport(request, null);
    }

    public MissingPerson submitReport(MissingPersonRequest request, User submittedBy) {
        validateRequest(request);
        MissingPerson person = new MissingPerson();
        person.setSubmittedBy(submittedBy);
        person.setCitizenNumber(submittedBy == null ? null : submittedBy.getCitizenNumber());
        person.setReporterName(submittedBy == null || isBlank(submittedBy.getFullName())
                ? "Unlinked Citizen" : submittedBy.getFullName());
        person.setReporterPhone(submittedBy == null ? "" : nullSafe(submittedBy.getPhone(), ""));
        person.setReporterEmail(submittedBy == null ? null : submittedBy.getEmail());
        person.setReporterRelationship(request.getReporterRelationship().trim());
        person.setMissingPersonName(request.getMissingPersonName().trim());
        person.setMissingPersonAge(request.getMissingPersonAge());
        person.setGender(request.getGender().trim());
        person.setHeight(request.getHeight());
        person.setWeight(request.getWeight());
        person.setPhysicalDescription(request.getPhysicalDescription());
        person.setLastSeenWearing(request.getLastSeenWearing());
        person.setLastSeenLocation(request.getLastSeenLocation().trim());
        person.setLastSeenDate(request.getLastSeenDate());
        person.setCircumstances(request.getCircumstances());
        person.setMedicalConditions(request.getMedicalConditions());
        person.setIsCritical(Boolean.TRUE.equals(request.getIsCritical()));
        person.setEvidenceImages(CitizenEvidenceImageValidator.validateAndMap(request.getEvidenceImages()));
        person.setReportedAt(LocalDateTime.now());
        person.setStatus(MissingPerson.ReportStatus.ACTIVE);
        person.setCaseNumber("MIS-" + LocalDateTime.now().getYear() + "-"
                + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        MissingPerson saved = missingPersonRepository.save(person);
        notifyReporter(saved, "Missing person report received",
                "Your report " + saved.getCaseNumber() + " was received and is active.");
        return saved;
    }

    @Transactional(readOnly = true)
    public List<MissingPerson> getAllReports() {
        return missingPersonRepository.findAllByOrderByReportedAtDesc();
    }

    @Transactional(readOnly = true)
    public MissingPerson getReportById(Long id) {
        return missingPersonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Missing person report not found."));
    }

    public MissingPerson assignOfficer(Long id, Long officerId, User assignedBy) {
        if (assignedBy == null || assignedBy.getRole() != Role.POLICE_HEAD || !assignedBy.isEnabled()) {
            throw new ValidationException("Only an active Police Head can assign a missing-person report.");
        }
        MissingPerson person = getReportById(id);
        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found."));
        if (officer.getRole() != Role.DETECTIVE || !officer.isEnabled()) {
            throw new ValidationException("The selected user is not an active detective.");
        }
        if (person.getStatus() != MissingPerson.ReportStatus.REVIEWED) {
            throw new ValidationException("Only reports reviewed by Preventive can be assigned to a detective.");
        }
        person.setAssignedOfficer(officer);
        person.setAssignedAt(LocalDateTime.now());
        person.setStatus(MissingPerson.ReportStatus.UNDER_INVESTIGATION);
        MissingPerson saved = missingPersonRepository.save(person);
        notifyReporter(saved, "Missing person report update",
                "Your report " + saved.getCaseNumber() + " was assigned to Detective "
                        + officer.getFullName() + " for investigation.");
        return saved;
    }

    public MissingPerson updateStatus(
            Long id, MissingPerson.ReportStatus status, String notes, User updatedBy) {
        if (status == null) {
            throw new ValidationException("A valid report status is required.");
        }
        if (updatedBy == null || !updatedBy.isEnabled()) {
            throw new ValidationException("An active Police Head or assigned Detective is required.");
        }
        MissingPerson person = getReportById(id);
        if (updatedBy.getRole() == Role.PREVENTIVE) {
            if (status != MissingPerson.ReportStatus.REVIEWED
                    && status != MissingPerson.ReportStatus.REJECTED) {
                throw new ValidationException("Preventive officers can only review or reject new missing-person reports.");
            }
            if (person.getStatus() != MissingPerson.ReportStatus.ACTIVE) {
                throw new ValidationException("Only new missing-person reports can be reviewed by Preventive.");
            }
        } else if (updatedBy.getRole() == Role.DETECTIVE
                && (person.getAssignedOfficer() == null
                || !Objects.equals(person.getAssignedOfficer().getId(), updatedBy.getId()))) {
            throw new ValidationException("Only the assigned detective can update this report.");
        }
        if (updatedBy.getRole() != Role.POLICE_HEAD && updatedBy.getRole() != Role.DETECTIVE
                && updatedBy.getRole() != Role.PREVENTIVE) {
            throw new ValidationException("Only Preventive, the Police Head, or the assigned detective can update this report.");
        }
        if (updatedBy.getRole() == Role.POLICE_HEAD
                && person.getStatus() == MissingPerson.ReportStatus.ACTIVE) {
            throw new ValidationException("Preventive must review the missing-person report before the Police Head can update it.");
        }
        boolean statusChanged = person.getStatus() != status;
        person.setStatus(status);
        if (notes != null && !notes.isBlank()) {
            person.setInvestigationNotes(notes.trim());
        }
        MissingPerson saved = missingPersonRepository.save(person);
        if (statusChanged) {
            notifyReporter(saved, "Missing person report update",
                    "Your report " + saved.getCaseNumber() + " status is "
                            + status.name().replace("_", " ") + ".");
        }
        return saved;
    }

    private void notifyReporter(MissingPerson person, String title, String details) {
        if (emailService != null && person.getReporterEmail() != null && !person.getReporterEmail().isBlank()) {
            emailService.sendNotificationEmail(
                    person.getReporterEmail(), person.getReporterName(), title,
                    title, details);
        }
    }

    @Transactional(readOnly = true)
    public List<MissingPerson> getReportsByStatus(MissingPerson.ReportStatus status) {
        return missingPersonRepository.findByStatusOrderByReportedAtDesc(status);
    }

    @Transactional(readOnly = true)
    public List<MissingPerson> getOfficerReports(Long officerId, User requestedBy) {
        if (requestedBy == null || !requestedBy.isEnabled()
                || (requestedBy.getRole() != Role.POLICE_HEAD && requestedBy.getRole() != Role.DETECTIVE)) {
            throw new ValidationException("Only the Police Head or a detective can view assigned reports.");
        }
        if (requestedBy.getRole() == Role.DETECTIVE && !Objects.equals(requestedBy.getId(), officerId)) {
            throw new ValidationException("Detectives can only view reports assigned to themselves.");
        }
        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found."));
        if (officer.getRole() != Role.DETECTIVE || !officer.isEnabled()) {
            throw new ValidationException("The selected user is not an active detective.");
        }
        return missingPersonRepository.findByAssignedOfficerOrderByReportedAtDesc(officer);
    }

    public void deleteReport(Long id) {
        missingPersonRepository.delete(getReportById(id));
    }

    private void validateRequest(MissingPersonRequest request) {
        if (request == null
                || isBlank(request.getReporterRelationship())
                || isBlank(request.getMissingPersonName())
                || request.getMissingPersonAge() == null
                || request.getMissingPersonAge() < 1
                || request.getMissingPersonAge() >= 100
                || isBlank(request.getGender())
                || isBlank(request.getLastSeenLocation())
                || request.getLastSeenDate() == null) {
            throw new ValidationException("Missing person and last-seen details are required.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private String nullSafe(String value, String fallback) {
        return isBlank(value) ? fallback : value.trim();
    }
}
