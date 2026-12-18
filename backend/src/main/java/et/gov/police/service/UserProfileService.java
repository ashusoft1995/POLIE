package et.gov.police.service;

import et.gov.police.dto.UserProfileRequest;
import et.gov.police.dto.UserProfileResponse;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Employee;
import et.gov.police.model.User;
import et.gov.police.repository.EmployeeRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Base64;

@Service
@Transactional
public class UserProfileService {
    private static final int MAX_AVATAR_DATA_URL_LENGTH = 700_000;

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    public UserProfileService(UserRepository userRepository, EmployeeRepository employeeRepository) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long userId) {
        User user = findUser(userId);
        Employee employee = employeeRepository.findByUserId(userId).orElse(null);
        return toResponse(user, employee);
    }

    public UserProfileResponse updateProfile(Long userId, UserProfileRequest request) {
        if (request == null) {
            throw new ValidationException("Profile information is required.");
        }

        User user = findUser(userId);
        if (request.name() != null && !request.name().isBlank()) {
            user.setFullName(request.name().trim());
        }
        if (request.phone() != null) user.setPhone(blankToNull(request.phone()));
        if (request.nationalId() != null || request.idNumber() != null) {
            user.setNationalId(blankToNull(request.nationalId() != null ? request.nationalId() : request.idNumber()));
        }
        if (request.dateOfBirth() != null) user.setDateOfBirth(parseDate(request.dateOfBirth()));
        if (request.gender() != null) user.setGender(blankToNull(request.gender()));
        if (request.address() != null) user.setAddress(blankToNull(request.address()));
        if (request.city() != null) user.setCity(blankToNull(request.city()));
        if (request.bio() != null) user.setBio(blankToNull(request.bio()));

        Employee employee = employeeRepository.findByUserId(userId).orElse(null);
        if (employee != null) {
            employee.setFullName(user.getFullName());
            if (request.phone() != null) employee.setPhone(user.getPhone());
            if (request.department() != null) employee.setDepartment(blankToNull(request.department()));
            if (request.rank() != null) employee.setRank(blankToNull(request.rank()));
            if (request.location() != null) {
                employee.setCity(blankToNull(request.location()));
                employee.setAddress(blankToNull(request.location()));
            } else {
                if (request.address() != null) employee.setAddress(blankToNull(request.address()));
                if (request.city() != null) employee.setCity(blankToNull(request.city()));
            }
            if (request.bio() != null) employee.setNotes(blankToNull(request.bio()));
            employeeRepository.save(employee);
        }

        User saved = userRepository.save(user);
        return toResponse(saved, employee);
    }

    public UserProfileResponse updateAvatar(Long userId, String avatarDataUrl) {
        User user = findUser(userId);
        if (avatarDataUrl == null || avatarDataUrl.isBlank()) {
            user.setAvatarDataUrl(null);
        } else {
            if (avatarDataUrl.length() > MAX_AVATAR_DATA_URL_LENGTH
                    || !avatarDataUrl.matches("^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$")) {
                throw new ValidationException("Profile photo must be a JPEG, PNG, or WebP image under 512 KB.");
            }
            try {
                Base64.getDecoder().decode(avatarDataUrl.substring(avatarDataUrl.indexOf(',') + 1));
            } catch (IllegalArgumentException e) {
                throw new ValidationException("Profile photo data is invalid.");
            }
            user.setAvatarDataUrl(avatarDataUrl);
        }
        return toResponse(userRepository.save(user), employeeRepository.findByUserId(userId).orElse(null));
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
    }

    private UserProfileResponse toResponse(User user, Employee employee) {
        String address = employee != null ? employee.getAddress() : user.getAddress();
        String city = employee != null ? employee.getCity() : user.getCity();
        String location = employee != null
                ? joinLocation(employee.getAddress(), employee.getCity())
                : joinLocation(user.getAddress(), user.getCity());
        return new UserProfileResponse(
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getNationalId(),
                user.getDateOfBirth() == null ? "" : user.getDateOfBirth().toString(),
                user.getGender(),
                address,
                city,
                employee != null ? employee.getBadgeNumber() : user.getBadge(),
                employee != null ? employee.getRank() : user.getRank(),
                employee != null ? employee.getDepartment() : null,
                location,
                employee != null && employee.getNotes() != null ? employee.getNotes() : user.getBio(),
                user.getAvatarDataUrl());
    }

    private LocalDate parseDate(String value) {
        if (value.isBlank()) return null;
        try {
            return LocalDate.parse(value);
        } catch (DateTimeParseException e) {
            throw new ValidationException("Date of birth must use YYYY-MM-DD format.");
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String joinLocation(String address, String city) {
        if (address == null || address.isBlank()) return city;
        if (city == null || city.isBlank()) return address;
        if (address.equalsIgnoreCase(city)) return address;
        return address + ", " + city;
    }
}
