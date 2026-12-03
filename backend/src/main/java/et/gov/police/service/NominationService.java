package et.gov.police.service;

import et.gov.police.dto.NominationRequest;
import et.gov.police.model.Nomination;
import et.gov.police.repository.NominationRepository;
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
 * Service for Nomination management
 */
@Slf4j
@Service
@Transactional
public class NominationService {

    @Autowired
    private NominationRepository nominationRepository;

    public Page<Nomination> getAllNominations(int page, int limit, Optional<String> status) {
        log.info("Fetching nominations");
        Sort sort = Sort.by("submittedAt").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        return nominationRepository.findAll(pageable);
    }

    public Nomination getNominationById(Long id) {
        log.info("Fetching nomination - id: {}", id);
        return nominationRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Nomination not found"));
    }

    public Nomination createNomination(NominationRequest request) {
        log.info("Creating nomination");
        validateNominationRequest(request);

        Nomination nomination = new Nomination();
        nomination.setNominatedOfficerId(request.getNominatedOfficerId());
        nomination.setAchievement(request.getAchievement());
        nomination.setDescription(request.getDescription());
        nomination.setNominatorName(request.getNominatorName());
        nomination.setNominatorPhone(request.getNominatorPhone());
        nomination.setStatus(Nomination.NominationStatus.PENDING);
        nomination.setSubmittedAt(LocalDateTime.now());

        Nomination saved = nominationRepository.save(nomination);
        log.info("Nomination created - id: {}", saved.getId());
        return saved;
    }

    public Nomination approveNomination(Long id) {
        log.info("Approving nomination - id: {}", id);
        Nomination nomination = getNominationById(id);
        nomination.setStatus(Nomination.NominationStatus.APPROVED);
        nomination.setApprovedAt(LocalDateTime.now());
        return nominationRepository.save(nomination);
    }

    public Nomination rejectNomination(Long id, String reason) {
        log.info("Rejecting nomination - id: {}", id);
        Nomination nomination = getNominationById(id);
        nomination.setStatus(Nomination.NominationStatus.REJECTED);
        nomination.setRejectionReason(reason);
        return nominationRepository.save(nomination);
    }

    public void deleteNomination(Long id) {
        log.info("Deleting nomination - id: {}", id);
        Nomination nomination = getNominationById(id);
        nominationRepository.delete(nomination);
    }

    public List<Nomination> getNominationsByStatus(Nomination.NominationStatus status) {
        log.info("Fetching nominations by status");
        return nominationRepository.findByStatusOrderBySubmittedAtDesc(status);
    }

    private void validateNominationRequest(NominationRequest request) {
        if (request.getNominatedOfficerId() == null) {
            throw new ValidationException("Nominated officer ID is required");
        }
        
        if (request.getDescription() == null || request.getDescription().length() < 20) {
            throw new ValidationException("Description must be at least 20 characters");
        }
    }
}
