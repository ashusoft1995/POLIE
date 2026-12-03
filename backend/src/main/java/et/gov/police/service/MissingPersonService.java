package et.gov.police.service;

import et.gov.police.dto.MissingPersonRequest;
import et.gov.police.model.MissingPerson;
import et.gov.police.repository.MissingPersonRepository;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service for Missing Person management
 */
@Slf4j
@Service
@Transactional
public class MissingPersonService {

    @Autowired
    private MissingPersonRepository missingPersonRepository;

    public Page<MissingPerson> getAllReports(int page, int limit, Optional<String> status) {
        log.info("Fetching missing person reports");
        Sort sort = Sort.by("reportedAt").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        return missingPersonRepository.findAll(pageable);
    }

    public MissingPerson getReportById(Long id) {
        log.info("Fetching missing person - id: {}", id);
        return missingPersonRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Missing person report not found"));
    }

    public MissingPerson createReport(MissingPersonRequest request) {
        log.info("Creating missing person report - name: {}", request.getFullName());
        validateMissingPersonRequest(request);

        MissingPerson person = new MissingPerson();
        person.setFullName(request.getFullName());
        person.setAge(request.getAge());
        person.setGender(request.getGender());
        person.setPhysicalDescription(request.getPhysicalDescription());
        person.setLastSeenLocation(request.getLastSeenLocation());
        person.setLastSeenDate(request.getLastSeenDate());
        person.setClothingDescription(request.getClothingDescription());
        person.setReporterName(request.getReporterName());
        person.setReporterPhone(request.getReporterPhone());
        person.setStatus(MissingPerson.ReportStatus.MISSING);
        person.setReportedAt(LocalDateTime.now());

        MissingPerson saved = missingPersonRepository.save(person);
        log.info("Missing person report created - id: {}", saved.getId());
        return saved;
    }

    public MissingPerson updateStatus(Long id, MissingPerson.ReportStatus status) {
        log.info("Updating missing person status - id: {}", id);
        MissingPerson person = getReportById(id);
        person.setStatus(status);
        person.setUpdatedAt(LocalDateTime.now());
        return missingPersonRepository.save(person);
    }

    public void deleteReport(Long id) {
        log.info("Deleting missing person report - id: {}", id);
        MissingPerson person = getReportById(id);
        missingPersonRepository.delete(person);
    }

    public List<MissingPerson> getReportsByStatus(MissingPerson.ReportStatus status) {
        log.info("Fetching missing persons by status");
        return missingPersonRepository.findByStatusOrderByReportedAtDesc(status);
    }

    private void validateMissingPersonRequest(MissingPersonRequest request) {
        if (request.getFullName() == null || request.getFullName().trim().isEmpty()) {
            throw new ValidationException("Full name is required");
        }
        
        if (request.getAge() == null || request.getAge() < 1 || request.getAge() > 150) {
            throw new ValidationException("Age must be between 1 and 150");
        }
        
        if (request.getPhysicalDescription() == null || request.getPhysicalDescription().length() < 10) {
            throw new ValidationException("Physical description must be at least 10 characters");
        }
    }
}
