package et.gov.police.dto;

import java.util.Map;

public record UserPreferencesResponse(
        String language,
        boolean darkMode,
        Map<String, Boolean> notifications) {
}
