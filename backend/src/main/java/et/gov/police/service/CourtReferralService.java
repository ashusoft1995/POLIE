package et.gov.police.service;

import et.gov.police.dto.CourtReferralRequest;
import et.gov.police.model.CourtReferral;
import et.gov.police.model.Case;
import et.gov.police.repository.CourtReferralRepository;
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
 * Service for Court Referral management
 */
@Slf4j
@Service
@Transactional
public class CourtReferralService {

    @Autowired
    private CourtReferralRepository courtReferralRepository;

    public Page<CourtReferral> getAllReferrals(int page, int limit, Optional<String> status) {
        log.info("Fetching court referrals");
        Sort sort = Sort.by("submittedAt").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        return courtReferralRepository.findAll(pageable);
    }

    public CourtReferral getReferralById(Long id) {
        log.info("Fetching referral - id: {}", id);
        return courtReferralRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Court referral not found"));
    }

    public CourtReferral createReferral(CourtReferralRequest request, Case caseEntity) {
        log.info("Creating court referral for case - caseId: {}", caseEntity.getId());
        validateCourtReferralRequest(request);

        CourtReferral referral = new CourtReferral();
        referral.setCaseEntity(caseEntity);
        referral.setCourtName(request.getCourtName());
        referral.setCharges(request.getCharges());
        referral.setRecommendedSentence(request.getRecommendedSentence());
        referral.setAdditionalNotes(request.getAdditionalNotes());
        referral.setStatus(CourtReferral.ReferralStatus.PENDING);
        referral.setSubmittedAt(LocalDateTime.now());

        CourtReferral saved = courtReferralRepository.save(referral);
        log.info("Court referral created - id: {}", saved.getId());
        return saved;
    }

    public CourtReferral approveReferral(Long id) {
        log.info("Approving court referral - id: {}", id);
        CourtReferral referral = getReferralById(id);
        referral.setStatus(CourtReferral.ReferralStatus.APPROVED);
        referral.setApprovedAt(LocalDateTime.now());
        return courtReferralRepository.save(referral);
    }

    public CourtReferral rejectReferral(Long id, String reason) {
        log.info("Rejecting court referral - id: {}", id);
        CourtReferral referral = getReferralById(id);
        referral.setStatus(CourtReferral.ReferralStatus.REJECTED);
        referral.setRejectionReason(reason);
        return courtReferralRepository.save(referral);
    }

    public void deleteReferral(Long id) {
        log.info("Deleting court referral - id: {}", id);
        CourtReferral referral = getReferralById(id);
        courtReferralRepository.delete(referral);
    }

    public List<CourtReferral> getReferralsByStatus(CourtReferral.ReferralStatus status) {
        log.info("Fetching referrals by status");
        return courtReferralRepository.findByStatus(status);
    }

    private void validateCourtReferralRequest(CourtReferralRequest request) {
        if (request.getCourtName() == null || request.getCourtName().isEmpty()) {
            throw new ValidationException("Court name is required");
        }
        
        if (request.getCharges() == null || request.getCharges().isEmpty()) {
            throw new ValidationException("Charges are required");
        }
    }
}
