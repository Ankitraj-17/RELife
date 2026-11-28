package com.relife.user.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LoginAttemptService {

    private final int maxAttempts;
    private final long lockoutDurationSeconds;
    private final Map<String, AttemptTracker> attemptsCache = new ConcurrentHashMap<>();

    public LoginAttemptService(
            @Value("${app.security.max-failed-attempts:5}") int maxAttempts,
            @Value("${app.security.lockout-duration-minutes:15}") int lockoutMinutes) {
        this.maxAttempts = maxAttempts;
        this.lockoutDurationSeconds = lockoutMinutes * 60L;
    }

    public void loginSucceeded(String key) {
        attemptsCache.remove(key.toLowerCase());
    }

    public void loginFailed(String key) {
        String cleanKey = key.toLowerCase();
        AttemptTracker tracker = attemptsCache.computeIfAbsent(cleanKey, k -> new AttemptTracker());
        tracker.recordFailedAttempt(maxAttempts, lockoutDurationSeconds);
    }

    public boolean isBlocked(String key) {
        AttemptTracker tracker = attemptsCache.get(key.toLowerCase());
        return tracker != null && tracker.isLocked();
    }

    private static class AttemptTracker {
        private int attempts;
        private Instant windowStart = Instant.now();
        private Instant lockedUntil = null;

        // Reset the window after 10 minutes of inactivity between failures
        private static final long WINDOW_SECONDS = 600;

        synchronized void recordFailedAttempt(int maxAttempts, long lockoutSeconds) {
            Instant now = Instant.now();
            if (windowStart.plusSeconds(WINDOW_SECONDS).isBefore(now)) {
                // Window expired — start fresh
                attempts = 1;
                windowStart = now;
                lockedUntil = null;
                return;
            }
            attempts++;
            if (attempts >= maxAttempts) {
                lockedUntil = now.plusSeconds(lockoutSeconds);
            }
        }

        synchronized boolean isLocked() {
            if (lockedUntil == null) {
                return false;
            }
            if (Instant.now().isAfter(lockedUntil)) {
                // Lockout expired — reset
                attempts = 0;
                lockedUntil = null;
                return false;
            }
            return true;
        }
    }
}
