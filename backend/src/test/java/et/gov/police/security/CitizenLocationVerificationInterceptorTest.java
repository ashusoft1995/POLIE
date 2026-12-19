package et.gov.police.security;

import et.gov.police.exception.LocationVerificationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.LocationVerificationService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CitizenLocationVerificationInterceptorTest {
    @Mock
    private LocationVerificationService locationVerificationService;

    private CitizenLocationVerificationInterceptor interceptor;
    private User citizen;

    @BeforeEach
    void setUp() {
        interceptor = new CitizenLocationVerificationInterceptor(locationVerificationService);
        citizen = new User();
        citizen.setId(1L);
        citizen.setUsername("citizen");
        citizen.setRole(Role.CITIZEN);
        setPrincipal(citizen);
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void blocksCitizenSubmissionWithoutValidLocationToken() {
        when(locationVerificationService.isEnforcementActive()).thenReturn(true);
        when(locationVerificationService.isTokenValid(null, citizen)).thenReturn(false);

        assertThrows(LocationVerificationException.class, () -> interceptor.preHandle(
                request("POST", "/api/missing-persons"), new MockHttpServletResponse(), new Object()));
    }

    @Test
    void preservesSubmissionFlowWhenBoundaryIsNotConfigured() throws Exception {
        when(locationVerificationService.isEnforcementActive()).thenReturn(false);

        assertTrue(interceptor.preHandle(
                request("POST", "/api/missing-persons"), new MockHttpServletResponse(), new Object()));
        verify(locationVerificationService, never()).isTokenValid(null, citizen);
    }

    @Test
    void doesNotRequireCitizenTokenForStaffSubmissions() throws Exception {
        User staff = new User();
        staff.setId(2L);
        staff.setUsername("officer");
        staff.setRole(Role.PREVENTIVE);
        setPrincipal(staff);
        when(locationVerificationService.isEnforcementActive()).thenReturn(true);

        assertTrue(interceptor.preHandle(
                request("POST", "/api/crime-reports"), new MockHttpServletResponse(), new Object()));
        verify(locationVerificationService, never()).isTokenValid(null, staff);
    }

    private static MockHttpServletRequest request(String method, String path) {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setMethod(method);
        request.setRequestURI(path);
        return request;
    }

    private static void setPrincipal(User user) {
        UserDetailsImpl principal = new UserDetailsImpl(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));
    }
}
