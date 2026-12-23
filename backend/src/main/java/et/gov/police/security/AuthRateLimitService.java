package et.gov.police.security;

import com.google.common.cache.Cache;
import com.google.common.cache.CacheBuilder;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.concurrent.TimeUnit;

@Service
public class AuthRateLimitService {
    private final Cache<String, Window> windows = CacheBuilder.newBuilder()
            .maximumSize(20_000)
            .expireAfterAccess(2, TimeUnit.HOURS)
            .build();

    public Decision tryAcquire(String key, int limit, Duration window) {
        if (limit < 1 || window.isZero() || window.isNegative() || window.toMillis() < 1) {
            throw new IllegalArgumentException("Rate limit and window must be positive.");
        }

        long now = System.currentTimeMillis();
        long windowMillis = window.toMillis();
        Window state = windows.asMap().computeIfAbsent(key, ignored -> new Window(now));
        synchronized (state) {
            if (now - state.startedAt >= windowMillis) {
                state.startedAt = now;
                state.requests = 0;
            }
            if (state.requests >= limit) {
                long remainingMillis = windowMillis - (now - state.startedAt);
                return new Decision(false, Math.max(1, (remainingMillis + 999) / 1000));
            }
            state.requests++;
            return new Decision(true, 0);
        }
    }

    public record Decision(boolean allowed, long retryAfterSeconds) {}

    private static final class Window {
        private long startedAt;
        private int requests;

        private Window(long startedAt) {
            this.startedAt = startedAt;
        }
    }
}
