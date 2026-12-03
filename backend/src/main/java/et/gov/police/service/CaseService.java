package et.gov.police.service;

import et.gov.police.dto.CaseRequest;
import et.gov.police.model.Case;
import et.gov.police.repository.CaseRepository;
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
 * Service for Detective Case management
 */
@Slf4j
@Service
@Transactional
public class CaseService {

    @Autowired
    private CaseRepository caseRepository;

    public Page<Case> getAllCases(int page, int limit, Optional<String> status) {
        log.info("Fetching detective cases");
        Sort sort = Sort.by("createdAt").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        return caseRepository.findAll(pageable);
    }

    public Case getCaseById(Long id) {
        log.info("Fetching case - id: {}", id);
        return caseRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Case not found"));
    }

    public Case createCase(CaseRequest request) {
        log.info("Creating detective case");
        validateCaseRequest(request);

        Case caseEntity = new Case();
        caseEntity.setCaseName(request.getCaseName());
        caseEntity.setCaseType(request.getCaseType());
        caseEntity.setDescription(request.getDescription());
        caseEntity.setStatus(Case.CaseStatus.OPEN);
        caseEntity.setPriority(Case.CasePriority.MEDIUM);
        caseEntity.setProgressPercentage(0);
        caseEntity.setCreatedAt(LocalDateTime.now());

        Case saved = caseRepository.save(caseEntity);
        log.info("Case created - id: {}", saved.getId());
        return saved;
    }

    public Case updateCase(Long id, CaseRequest request) {
        log.info("Updating case - id: {}", id);
        Case caseEntity = getCaseById(id);
        caseEntity.setCaseName(request.getCaseName());
        caseEntity.setDescription(request.getDescription());
        caseEntity.setUpdatedAt(LocalDateTime.now());
        return caseRepository.save(caseEntity);
    }

    public Case updateCaseStatus(Long id, Case.CaseStatus status) {
        log.info("Updating case status - id: {}", id);
        Case caseEntity = getCaseById(id);
        caseEntity.setStatus(status);
        caseEntity.setUpdatedAt(LocalDateTime.now());
        return caseRepository.save(caseEntity);
    }

    public Case updateCaseProgress(Long id, Integer progress) {
        log.info("Updating case progress - id: {}", id);
        Case caseEntity = getCaseById(id);
        caseEntity.setProgressPercentage(progress);
        caseEntity.setUpdatedAt(LocalDateTime.now());
        return caseRepository.save(caseEntity);
    }

    public void deleteCase(Long id) {
        log.info("Deleting case - id: {}", id);
        Case caseEntity = getCaseById(id);
        caseRepository.delete(caseEntity);
    }

    public List<Case> getCasesByStatus(Case.CaseStatus status) {
        log.info("Fetching cases by status");
        return caseRepository.findByStatus(status);
    }

    private void validateCaseRequest(CaseRequest request) {
        if (request.getCaseName() == null || request.getCaseName().length() < 10) {
            throw new ValidationException("Case name must be at least 10 characters");
        }
        
        if (request.getDescription() == null || request.getDescription().length() < 20) {
            throw new ValidationException("Description must be at least 20 characters");
        }
    }
}
