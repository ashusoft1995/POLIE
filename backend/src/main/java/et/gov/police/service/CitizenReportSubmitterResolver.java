package et.gov.police.service;

import et.gov.police.exception.ValidationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class CitizenReportSubmitterResolver {
    private final UserRepository userRepository;

    public CitizenReportSubmitterResolver(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User resolve(User authenticatedUser, String citizenNumber) {
        if (authenticatedUser != null && authenticatedUser.getRole() == Role.CITIZEN) {
            return authenticatedUser;
        }
        if (citizenNumber == null || citizenNumber.isBlank()) {
            return null;
        }

        return userRepository.findByCitizenNumber(citizenNumber.trim())
                .filter(user -> user.getRole() == Role.CITIZEN)
                .orElseThrow(() -> new ValidationException("Citizen account number was not found."));
    }
}
