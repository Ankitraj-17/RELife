package com.relife.user.service;

import com.relife.common.AccountLockedException;
import com.relife.common.BadRequestException;
import com.relife.config.JwtTokenProvider;
import com.relife.config.UserPrincipal;
import com.relife.user.dto.AuthResponse;
import com.relife.user.dto.LoginRequest;
import com.relife.user.dto.RegisterRequest;
import com.relife.user.entity.User;
import com.relife.user.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final LoginAttemptService loginAttemptService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtTokenProvider tokenProvider,
                       LoginAttemptService loginAttemptService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.loginAttemptService = loginAttemptService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("Email already registered: " + email);
        }

        User user = new User(
                request.getName().trim(),
                email,
                passwordEncoder.encode(request.getPassword())
        );

        User savedUser = userRepository.save(user);
        String token = tokenProvider.generateTokenForUser(savedUser.getId());

        return new AuthResponse(
                token,
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getRole().name(),
                savedUser.getCurrency()
        );
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        if (loginAttemptService.isBlocked(email)) {
            throw new AccountLockedException("Account temporarily locked due to multiple failed login attempts. Please try again after 15 minutes.");
        }

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );

            loginAttemptService.loginSucceeded(email);

            // Principal is already loaded by Spring Security — no extra DB round-trip needed
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
            String token = tokenProvider.generateToken(authentication);

            return new AuthResponse(
                    token,
                    principal.getId(),
                    principal.getName(),
                    principal.getUsername(),
                    authentication.getAuthorities().iterator().next().getAuthority().replace("ROLE_", ""),
                    principal.getCurrency()
            );
        } catch (BadCredentialsException ex) {
            loginAttemptService.loginFailed(email);
            throw ex;
        }
    }
}
