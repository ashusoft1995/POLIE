package et.gov.police.config;

import et.gov.police.security.JwtAuthFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.http.HttpMethod;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter      jwtAuthFilter;
    private final UserDetailsService userDetailsService;

    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter, UserDetailsService userDetailsService) {
        this.jwtAuthFilter      = jwtAuthFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public AuthenticationManager authenticationManager() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return new ProviderManager(provider);
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsSource()))
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/health").permitAll()
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/location-verification/**").hasRole("CITIZEN")
                .requestMatchers(HttpMethod.GET, "/api/crime-reports/location-boundary-status").permitAll()
                .requestMatchers("/api/citizen/reports").hasRole("CITIZEN")
                .requestMatchers("/api/profile/**", "/api/preferences/**").authenticated()
                .requestMatchers("/api/criminal-records", "/api/criminal-records/**").hasAnyRole(
                    "PREVENTIVE", "POLICE_HEAD", "DETECTIVE", "SYSTEM_ADMIN")
                .requestMatchers("/api/cases", "/api/cases/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/crime-reports").hasAnyRole(
                    "CITIZEN", "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/crime-reports", "/api/crime-reports/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/traffic-reports").hasAnyRole(
                    "CITIZEN", "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/traffic-reports", "/api/traffic-reports/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/missing-persons").hasAnyRole(
                    "CITIZEN", "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/missing-persons", "/api/missing-persons/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/nominations").hasAnyRole(
                    "CITIZEN", "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/nominations", "/api/nominations/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/leave-requests", "/api/leave-requests/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/employees", "/api/employees/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/employee-records", "/api/employee-records/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/payroll", "/api/payroll/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/evidence", "/api/evidence/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/api/court-referrals", "/api/court-referrals/**").hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
                .requestMatchers("/error").permitAll()
                .anyRequest().hasAnyRole(
                    "POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN")
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        config.setAllowedHeaders(List.of("*"));
        config.setExposedHeaders(List.of("Authorization"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
