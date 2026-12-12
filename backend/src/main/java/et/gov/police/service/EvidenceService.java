package et.gov.police.service;

import et.gov.police.dto.EvidenceRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Case;
import et.gov.police.model.Evidence;
import et.gov.police.model.User;
import et.gov.police.repository.CaseRepository;
import et.gov.police.repository.EvidenceRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@Transactional
public class EvidenceService {
    private final EvidenceRepository evidenceRepository;
    private final CaseRepository caseRepository;
    private final UserRepository userRepository;

    public EvidenceService(
            EvidenceRepository evidenceRepository,
            CaseRepository caseRepository,
            UserRepository userRepository) {
        this.evidenceRepository = evidenceRepository;
        this.caseRepository = caseRepository;
        this.userRepository = userRepository;
    }

    public Evidence addEvidence(EvidenceRequest request, Long collectedById) {
        if (request == null || request.getCaseId() == null) {
            throw new ValidationException("Evidence and case details are required.");
        }
        if (request.getDescription() == null || request.getDescription().isBlank()
                || request.getCollectedLocation() == null || request.getCollectedLocation().isBlank()) {
            throw new ValidationException("Evidence description and collection location are required.");
        }
        Case caseEntity = caseRepository.findById(request.getCaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Case not found."));
        User collector = userRepository.findById(collectedById)
                .orElseThrow(() -> new ResourceNotFoundException("Collecting officer not found."));

        Evidence evidence = new Evidence();
        evidence.setEvidenceNumber("EVD-" + Year.now() + "-"
                + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        evidence.setCaseEntity(caseEntity);
        evidence.setCollectedBy(collector);
        evidence.setType(parseType(request.getType()));
        evidence.setDescription(request.getDescription().trim());
        evidence.setCollectedLocation(request.getCollectedLocation().trim());
        evidence.setCollectedDate(request.getCollectedDate() == null
                ? LocalDateTime.now() : request.getCollectedDate());
        evidence.setStorageLocation(request.getStorageLocation());
        evidence.setNotes(request.getNotes());
        evidence.setFilePath(request.getFilePath());
        evidence.setCustody(Evidence.ChainOfCustody.COLLECTED);
        return evidenceRepository.save(evidence);
    }

    @Transactional(readOnly = true)
    public List<Evidence> getEvidenceByCase(Long caseId) {
        Case caseEntity = caseRepository.findById(caseId)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found."));
        return evidenceRepository.findByCaseEntityOrderByCollectedDateDesc(caseEntity);
    }

    @Transactional(readOnly = true)
    public Evidence getEvidenceById(Long id) {
        return evidenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Evidence not found."));
    }

    public Evidence updateCustody(Long id, Evidence.ChainOfCustody custody) {
        if (custody == null) {
            throw new ValidationException("A valid chain-of-custody status is required.");
        }
        Evidence evidence = getEvidenceById(id);
        evidence.setCustody(custody);
        return evidenceRepository.save(evidence);
    }

    public Evidence addAnalysis(Long id, String analysisResult) {
        if (analysisResult == null || analysisResult.isBlank()) {
            throw new ValidationException("Analysis result is required.");
        }
        Evidence evidence = getEvidenceById(id);
        evidence.setAnalysisResult(analysisResult.trim());
        evidence.setAnalyzedAt(LocalDateTime.now());
        evidence.setCustody(Evidence.ChainOfCustody.IN_ANALYSIS);
        return evidenceRepository.save(evidence);
    }

    @Transactional(readOnly = true)
    public Long countByCase(Long caseId) {
        Case caseEntity = caseRepository.findById(caseId)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found."));
        return evidenceRepository.countByCaseEntity(caseEntity);
    }

    private Evidence.EvidenceType parseType(String type) {
        try {
            return Evidence.EvidenceType.valueOf(type.trim().replace(' ', '_').toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new ValidationException("A valid evidence type is required.");
        }
    }
}
