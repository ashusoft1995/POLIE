package et.gov.police.dto;

import java.util.Map;

public record UserPreferencesRequest(
        String language,
        Boolean darkMode,
        Map<String, Boolean> notifications) {
}
