package et.gov.police.service;

import et.gov.police.dto.CitizenRegistrationRequest;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.UserRepository;
import et.gov.police.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtTokenProvider tokenProvider;
    @Mock
    private EmailService emailService;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(userRepository, passwordEncoder, tokenProvider, emailService);
    }

    @Test
    void citizenRegistrationAlwaysCreatesCitizenRole() {
        CitizenRegistrationRequest request = new CitizenRegistrationRequest();
        request.setFullName("  Citizen Example ");
        request.setEmail(" Citizen@Example.com ");
        request.setPassword("secure-pass");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(passwordEncoder.encode("secure-pass")).thenReturn("encoded-pass");

        User user = authService.registerCitizen(request);

        assertEquals("Citizen Example", user.getFullName());
        assertEquals("citizen@example.com", user.getEmail());
        assertEquals("citizen@example.com", user.getUsername());
        assertEquals(Role.CITIZEN, user.getRole());
        assertEquals("encoded-pass", user.getPassword());
        verify(userRepository).save(user);
    }

    @Test
    void citizenRegistrationRejectsShortPasswordsBeforeSaving() {
        CitizenRegistrationRequest request = new CitizenRegistrationRequest();
        request.setFullName("Citizen Example");
        request.setEmail("citizen@example.com");
        request.setPassword("short");

        assertThrows(ValidationException.class, () -> authService.registerCitizen(request));
        verifyNoInteractions(userRepository, passwordEncoder);
    }
}
