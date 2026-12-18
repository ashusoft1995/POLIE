package et.gov.police.service;

import et.gov.police.dto.MissingPersonRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.MissingPerson;
import et.gov.police.model.User;
import et.gov.police.repository.MissingPersonRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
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

    public MissingPerson assignOfficer(Long id, Long officerId) {
        MissingPerson person = getReportById(id);
        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found."));
        if (!officer.isEnabled()) {
            throw new ValidationException("Officer account is disabled.");
        }
        person.setAssignedOfficer(officer);
        person.setAssignedAt(LocalDateTime.now());
        person.setStatus(MissingPerson.ReportStatus.UNDER_INVESTIGATION);
        return missingPersonRepository.save(person);
    }

    public MissingPerson updateStatus(Long id, MissingPerson.ReportStatus status, String notes) {
        if (status == null) {
            throw new ValidationException("A valid report status is required.");
        }
        MissingPerson person = getReportById(id);
        person.setStatus(status);
        if (notes != null && !notes.isBlank()) {
            person.setInvestigationNotes(notes.trim());
        }
        MissingPerson saved = missingPersonRepository.save(person);
        notifyReporter(saved, "Missing person report update",
                "Your report " + saved.getCaseNumber() + " status is " + status.name().replace("_", " ") + ".");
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
    public List<MissingPerson> getOfficerReports(Long officerId) {
        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found."));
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
