package rental.car.appbackend.service;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import rental.car.appbackend.dto.AuthRequest;
import rental.car.appbackend.dto.AuthResponse;
import rental.car.appbackend.model.User;
import rental.car.appbackend.repository.UserRepository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AuthServiceTest {

    @Test
    void shouldAuthenticateUserAndReturnToken() {
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        JwtService jwtService = mock(JwtService.class);
        AuthService authService = new AuthService(userRepository, passwordEncoder, jwtService);

        User user = buildUser();

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "encoded-password")).thenReturn(true);
        when(jwtService.generateToken(user)).thenReturn("jwt-token");

        AuthResponse response = authService.authenticate(new AuthRequest("user@example.com", "password123"));

        assertEquals("jwt-token", response.token());
        assertEquals(user.getEmail(), response.email());
    }

    @Test
    void shouldRejectInvalidCredentials() {
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        JwtService jwtService = mock(JwtService.class);
        AuthService authService = new AuthService(userRepository, passwordEncoder, jwtService);

        User user = buildUser();

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("bad-password", "encoded-password")).thenReturn(false);

        assertThrows(
                ResponseStatusException.class,
                () -> authService.authenticate(new AuthRequest("user@example.com", "bad-password"))
        );
    }

    private User buildUser() {
        User user = new User();
        user.setId(UUID.fromString("33333333-3333-3333-3333-333333333333"));
        user.setEmail("user@example.com");
        user.setPassword("encoded-password");
        user.setFirstName("Jan");
        user.setLastName("Kowalski");
        user.setDateOfBirth(LocalDate.parse("1990-01-01"));
        user.setDrivingLicense(true);
        user.setIsAdmin(false);
        return user;
    }
}
