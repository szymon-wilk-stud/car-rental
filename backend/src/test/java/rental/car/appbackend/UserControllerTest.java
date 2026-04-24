package rental.car.appbackend;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import rental.car.appbackend.dto.AuthResponse;
import rental.car.appbackend.model.User;
import rental.car.appbackend.repository.UserRepository;
import rental.car.appbackend.service.AuthService;

import java.time.LocalDate;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UserControllerTest {

    @Test
    void shouldReturnTokenAfterSuccessfulRegistration() throws Exception {
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        AuthService authService = mock(AuthService.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new UserController(userRepository, passwordEncoder, authService)
        ).build();

        User savedUser = new User();
        savedUser.setId(UUID.fromString("22222222-2222-2222-2222-222222222222"));
        savedUser.setEmail("new@example.com");
        savedUser.setPassword("encoded-password");
        savedUser.setFirstName("Anna");
        savedUser.setLastName("Nowak");
        savedUser.setDateOfBirth(LocalDate.parse("1995-05-10"));
        savedUser.setDrivingLicense(true);
        savedUser.setIsAdmin(false);

        AuthResponse response = new AuthResponse(
                "new-token",
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getFirstName(),
                savedUser.getLastName(),
                savedUser.getDateOfBirth(),
                savedUser.getDrivingLicense(),
                savedUser.getIsAdmin()
        );

        when(passwordEncoder.encode("password123")).thenReturn("encoded-password");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);
        when(authService.createAuthResponse(savedUser)).thenReturn(response);

        mockMvc.perform(post("/api/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "new@example.com",
                                  "password": "password123",
                                  "firstName": "Anna",
                                  "lastName": "Nowak",
                                  "dateOfBirth": "1995-05-10",
                                  "drivingLicense": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").value("new-token"))
                .andExpect(jsonPath("$.email").value("new@example.com"))
                .andExpect(jsonPath("$.isAdmin").value(false));

        verify(passwordEncoder).encode("password123");
        verify(userRepository).save(any(User.class));
        verify(authService).createAuthResponse(savedUser);
    }
}
