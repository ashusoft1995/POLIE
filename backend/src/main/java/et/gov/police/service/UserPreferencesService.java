package et.gov.police.service;

import et.gov.police.dto.UserPreferencesRequest;
import et.gov.police.dto.UserPreferencesResponse;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.User;
import et.gov.police.model.UserPreferences;
import et.gov.police.repository.UserPreferencesRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Map;

@Service
@Transactional
public class UserPreferencesService {
    private final UserPreferencesRepository preferencesRepository;
    private final ObjectMapper objectMapper;

    public UserPreferencesService(UserPreferencesRepository preferencesRepository, ObjectMapper objectMapper) {
        this.preferencesRepository = preferencesRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public UserPreferencesResponse getFor(User user) {
        return preferencesRepository.findByUserId(user.getId())
                .map(this::toResponse)
                .orElseGet(() -> new UserPreferencesResponse("en", false, Map.of()));
    }

    public UserPreferencesResponse updateFor(User user, UserPreferencesRequest request) {
        UserPreferences preferences = preferencesRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    UserPreferences created = new UserPreferences();
                    created.setUser(user);
                    return created;
                });

        if (request.language() != null) {
            String language = request.language().trim().toLowerCase(Locale.ROOT);
            if (!language.matches("en|am|om")) {
                throw new ValidationException("Language must be en, am, or om.");
            }
            preferences.setLanguage(language);
        }
        if (request.darkMode() != null) preferences.setDarkMode(request.darkMode());
        if (request.notifications() != null) {
            if (request.notifications().entrySet().stream().anyMatch(entry ->
                    entry.getKey() == null || !entry.getKey().matches("[a-zA-Z][a-zA-Z0-9_-]{0,59}")
                            || entry.getValue() == null)) {
                throw new ValidationException("Notification settings contain an invalid key or value.");
            }
            try {
                preferences.setNotificationSettings(objectMapper.writeValueAsString(request.notifications()));
            } catch (JsonProcessingException e) {
                throw new ValidationException("Notification settings could not be saved.");
            }
        }

        return toResponse(preferencesRepository.save(preferences));
    }

    private UserPreferencesResponse toResponse(UserPreferences preferences) {
        return new UserPreferencesResponse(
                preferences.getLanguage(),
                preferences.isDarkMode(),
                readNotifications(preferences.getNotificationSettings()));
    }

    private Map<String, Boolean> readNotifications(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Stored notification preferences are invalid.", e);
        }
    }
}
