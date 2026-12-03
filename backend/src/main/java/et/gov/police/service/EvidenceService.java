package et.gov.police.service;

import et.gov.police.dto.EvidenceRequest;
import et.gov.police.model.Evidence;
import et.gov.police.model.Case;
import et.gov.police.repository.EvidenceRepository;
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

/**
 * Service for Evidence management
 */
@Slf4j
@Service
@Transactional
public class EvidenceService {

    @Autowired
    private EvidenceRepository evidenceRepository;

    public Page<Evidence> getAllEvidence(int page, int limit) {
        log.info("Fetching evidence records");
        Sort sort = Sort.by("collectedDate").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        return evidenceRepository.findAll(pageable);
    }

    public Evidence getEvidenceById(Long id) {
        log.info("Fetching evidence - id: {}", id);
        return evidenceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Evidence not found"));
    }

    public Evidence createEvidence(EvidenceRequest request, Case caseEntity) {
        log.info("Creating evidence for case - caseId: {}", caseEntity.getId());
        validateEvidenceRequest(request);

        Evidence evidence = new Evidence();
        evidence.setCaseEntity(caseEntity);
        evidence.setDescription(request.getDescription());
        evidence.setLocation(request.getLocation());
        evidence.setCollectedDate(request.getCollectedDate());
        evidence.setCollectedBy(request.getCollectedBy());
        evidence.setType(request.getType());
        evidence.setStatus(Evidence.ChainOfCustody.CATALOGUED);
        evidence.setCreatedAt(LocalDateTime.now());

        Evidence saved = evidenceRepository.save(evidence);
        log.info("Evidence created - id: {}", saved.getId());
        return saved;
    }

    public Evidence updateEvidence(Long id, EvidenceRequest request) {
        log.info("Updating evidence - id: {}", id);
        Evidence evidence = getEvidenceById(id);
        evidence.setDescription(request.getDescription());
        evidence.setLocation(request.getLocation());
        evidence.setUpdatedAt(LocalDateTime.now());
        return evidenceRepository.save(evidence);
    }

    public Evidence updateEvidenceStatus(Long id, Evidence.ChainOfCustody status) {
        log.info("Updating evidence status - id: {}", id);
        Evidence evidence = getEvidenceById(id);
        evidence.setStatus(status);
        evidence.setUpdatedAt(LocalDateTime.now());
        return evidenceRepository.save(evidence);
    }

    public void deleteEvidence(Long id) {
        log.info("Deleting evidence - id: {}", id);
        Evidence evidence = getEvidenceById(id);
        evidenceRepository.delete(evidence);
    }

    public List<Evidence> getEvidenceByCase(Case caseEntity) {
        log.info("Fetching evidence for case - caseId: {}", caseEntity.getId());
        return evidenceRepository.findByCaseEntityOrderByCollectedDateDesc(caseEntity);
    }

    public List<Evidence> getEvidenceByType(Evidence.EvidenceType type) {
        log.info("Fetching evidence by type");
        return evidenceRepository.findByType(type);
    }

    private void validateEvidenceRequest(EvidenceRequest request) {
        if (request.getDescription() == null || request.getDescription().isEmpty()) {
            throw new ValidationException("Description is required");
        }
        
        if (request.getLocation() == null || request.getLocation().isEmpty()) {
            throw new ValidationException("Location is required");
        }
    }
}
