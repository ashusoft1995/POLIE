package et.gov.police.service;

import et.gov.police.dto.LeaveRequestDto;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.LeaveRequest;
import et.gov.police.model.User;
import et.gov.police.repository.LeaveRequestRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class LeaveRequestService {
    private final LeaveRequestRepository leaveRequestRepository;
    private final UserRepository userRepository;
    @Autowired
    private EmailService emailService;

    public LeaveRequestService(LeaveRequestRepository leaveRequestRepository, UserRepository userRepository) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.userRepository = userRepository;
    }

    public LeaveRequest submitLeaveRequest(LeaveRequestDto request, Long employeeId) {
        validateRequest(request);
        User employee = getEnabledUser(employeeId);
        LeaveRequest leave = new LeaveRequest();
        leave.setEmployee(employee);
        leave.setLeaveType(parseLeaveType(request.getLeaveType()));
        leave.setStartDate(request.getStartDate());
        leave.setEndDate(request.getEndDate());
        leave.setNumberOfDays((int) ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate()) + 1);
        leave.setReason(request.getReason().trim());
        leave.setContactDuringLeave(request.getContactDuringLeave());
        leave.setStatus(LeaveRequest.LeaveStatus.PENDING);
        leave.setRequestedAt(LocalDateTime.now());
        LeaveRequest saved = leaveRequestRepository.save(leave);
        notifyEmployee(saved, "Leave request submitted",
                "Your leave request for " + saved.getNumberOfDays() + " day(s) was submitted.");
        return saved;
    }

    @Transactional(readOnly = true)
    public List<LeaveRequest> getAllLeaveRequests() {
        return leaveRequestRepository.findAllByOrderByRequestedAtDesc();
    }

    @Transactional(readOnly = true)
    public LeaveRequest getLeaveRequestById(Long id) {
        return leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found."));
    }

    @Transactional(readOnly = true)
    public List<LeaveRequest> getLeaveRequestsByStatus(LeaveRequest.LeaveStatus status) {
        return leaveRequestRepository.findByStatusOrderByRequestedAtDesc(status);
    }

    @Transactional(readOnly = true)
    public List<LeaveRequest> getEmployeeLeaveRequests(Long employeeId) {
        return leaveRequestRepository.findByEmployeeOrderByRequestedAtDesc(getEnabledUser(employeeId));
    }

    public LeaveRequest approveLeaveRequest(Long id, Long approverId, String notes) {
        LeaveRequest leave = requirePending(id);
        leave.setStatus(LeaveRequest.LeaveStatus.APPROVED);
        leave.setApprovedBy(getEnabledUser(approverId));
        leave.setReviewedAt(LocalDateTime.now());
        leave.setReviewNotes(notes);
        LeaveRequest saved = leaveRequestRepository.save(leave);
        notifyEmployee(saved, "Leave request approved",
                "Your leave request from " + saved.getStartDate() + " to " + saved.getEndDate() + " was approved.");
        return saved;
    }

    public LeaveRequest rejectLeaveRequest(Long id, Long approverId, String notes) {
        LeaveRequest leave = requirePending(id);
        leave.setStatus(LeaveRequest.LeaveStatus.REJECTED);
        leave.setApprovedBy(getEnabledUser(approverId));
        leave.setReviewedAt(LocalDateTime.now());
        leave.setReviewNotes(notes);
        LeaveRequest saved = leaveRequestRepository.save(leave);
        notifyEmployee(saved, "Leave request rejected",
                "Your leave request was rejected."
                        + (notes == null || notes.isBlank() ? "" : " Reason: " + notes));
        return saved;
    }

    private LeaveRequest requirePending(Long id) {
        LeaveRequest leave = getLeaveRequestById(id);
        if (leave.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new ValidationException("Only pending leave requests can be reviewed.");
        }
        return leave;
    }

    private void notifyEmployee(LeaveRequest leave, String title, String details) {
        if (emailService != null && leave.getEmployee() != null
                && leave.getEmployee().getEmail() != null) {
            emailService.sendNotificationEmail(
                    leave.getEmployee().getEmail(), leave.getEmployee().getFullName(),
                    title, title, details);
        }
    }

    private User getEnabledUser(Long id) {
        if (id == null) {
            throw new ValidationException("User id is required.");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (!user.isEnabled()) {
            throw new ValidationException("User account is disabled.");
        }
        return user;
    }

    private void validateRequest(LeaveRequestDto request) {
        if (request == null || request.getStartDate() == null || request.getEndDate() == null) {
            throw new ValidationException("Start and end dates are required.");
        }
        if (request.getStartDate().isBefore(LocalDate.now())) {
            throw new ValidationException("Start date cannot be in the past.");
        }
        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new ValidationException("End date cannot be before start date.");
        }
        if (request.getReason() == null || request.getReason().isBlank()) {
            throw new ValidationException("A reason is required.");
        }
        parseLeaveType(request.getLeaveType());
    }

    private LeaveRequest.LeaveType parseLeaveType(String value) {
        try {
            return LeaveRequest.LeaveType.valueOf(value.trim().replace(' ', '_').toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new ValidationException("A valid leave type is required.");
        }
    }
}
