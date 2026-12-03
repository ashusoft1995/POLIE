package et.gov.police.service;

import et.gov.police.dto.LeaveRequestDto;
import et.gov.police.model.LeaveRequest;
import et.gov.police.model.Employee;
import et.gov.police.repository.LeaveRequestRepository;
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

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

/**
 * Service for Leave Request management
 */
@Slf4j
@Service
@Transactional
public class LeaveRequestService {

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    /**
     * Get all leave requests with pagination
     */
    public Page<LeaveRequest> getAllLeaveRequests(int page, int limit, Optional<String> status) {
        log.info("Fetching leave requests - page: {}, limit: {}", page, limit);
        
        Sort sort = Sort.by("requestedAt").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        
        if (status.isPresent()) {
            return leaveRequestRepository.findByStatus(
                LeaveRequest.LeaveStatus.valueOf(status.get()),
                pageable
            );
        }
        
        return leaveRequestRepository.findAll(pageable);
    }

    /**
     * Get single leave request
     */
    public LeaveRequest getLeaveRequestById(Long id) {
        log.info("Fetching leave request - id: {}", id);
        return leaveRequestRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Leave request not found with ID: " + id
            ));
    }

    /**
     * Create leave request
     */
    public LeaveRequest createLeaveRequest(LeaveRequestDto request, Employee employee) {
        log.info("Creating leave request - employeeId: {}", employee.getId());
        
        validateLeaveRequest(request);
        
        LeaveRequest leave = new LeaveRequest();
        leave.setEmployee(employee);
        leave.setLeaveType(LeaveRequest.LeaveType.valueOf(request.getLeaveType()));
        leave.setStartDate(request.getStartDate());
        leave.setEndDate(request.getEndDate());
        
        // Calculate number of days
        long days = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate()) + 1;
        leave.setNumberOfDays((int) days);
        
        leave.setReason(request.getReason());
        leave.setStatus(LeaveRequest.LeaveStatus.PENDING);
        leave.setRequestedAt(LocalDateTime.now());
        
        LeaveRequest saved = leaveRequestRepository.save(leave);
        log.info("Leave request created successfully - id: {}", saved.getId());
        return saved;
    }

    /**
     * Approve leave request
     */
    public LeaveRequest approveLeaveRequest(Long id, Employee approver, String notes) {
        log.info("Approving leave request - id: {}", id);
        
        LeaveRequest leave = getLeaveRequestById(id);
        
        if (leave.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new ValidationException("Only pending leave requests can be approved");
        }
        
        leave.setStatus(LeaveRequest.LeaveStatus.APPROVED);
        leave.setApprovedBy(approver);
        leave.setApprovedAt(LocalDateTime.now());
        leave.setApprovalNotes(notes);
        
        LeaveRequest updated = leaveRequestRepository.save(leave);
        log.info("Leave request approved successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Reject leave request
     */
    public LeaveRequest rejectLeaveRequest(Long id, String reason) {
        log.info("Rejecting leave request - id: {}", id);
        
        LeaveRequest leave = getLeaveRequestById(id);
        
        if (leave.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new ValidationException("Only pending leave requests can be rejected");
        }
        
        leave.setStatus(LeaveRequest.LeaveStatus.REJECTED);
        leave.setRejectionReason(reason);
        leave.setRejectedAt(LocalDateTime.now());
        
        LeaveRequest updated = leaveRequestRepository.save(leave);
        log.info("Leave request rejected successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Get leave requests by employee
     */
    public List<LeaveRequest> getLeaveRequestsByEmployee(Employee employee) {
        log.info("Fetching leave requests for employee - employeeId: {}", employee.getId());
        return leaveRequestRepository.findByEmployeeOrderByRequestedAtDesc(employee);
    }

    /**
     * Get pending leave requests
     */
    public List<LeaveRequest> getPendingLeaveRequests() {
        log.info("Fetching pending leave requests");
        return leaveRequestRepository.findByStatusOrderByRequestedAtDesc(LeaveRequest.LeaveStatus.PENDING);
    }

    /**
     * Delete leave request
     */
    public void deleteLeaveRequest(Long id) {
        log.info("Deleting leave request - id: {}", id);
        
        LeaveRequest leave = getLeaveRequestById(id);
        
        if (leave.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new ValidationException("Cannot delete non-pending leave requests");
        }
        
        leaveRequestRepository.delete(leave);
        log.info("Leave request deleted successfully - id: {}", id);
    }

    /**
     * Validate leave request
     */
    private void validateLeaveRequest(LeaveRequestDto request) {
        if (request.getStartDate() == null || request.getEndDate() == null) {
            throw new ValidationException("Start and end dates are required");
        }
        
        if (request.getStartDate().isBefore(LocalDate.now())) {
            throw new ValidationException("Start date cannot be in the past");
        }
        
        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new ValidationException("End date must be after start date");
        }
        
        if (request.getLeaveType() == null || request.getLeaveType().isEmpty()) {
            throw new ValidationException("Leave type is required");
        }
    }
}
