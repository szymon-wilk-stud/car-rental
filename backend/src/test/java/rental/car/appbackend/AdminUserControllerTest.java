package rental.car.appbackend;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import rental.car.appbackend.model.User;
import rental.car.appbackend.repository.ReservationRepository;
import rental.car.appbackend.repository.UserRepository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AdminUserControllerTest {

    @Test
    void shouldCreateUserWithSelectedAdminFlag() throws Exception {
        UserRepository userRepository = mock(UserRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminUserController(userRepository, reservationRepository, passwordEncoder)
        ).build();

        User savedUser = createUser();
        savedUser.setId(UUID.fromString("44444444-4444-4444-4444-444444444444"));
        savedUser.setIsAdmin(true);

        when(passwordEncoder.encode("password123")).thenReturn("encoded-password");
        when(userRepository.existsByEmail("admin@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        mockMvc.perform(post("/api/admin/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(userPayload("admin@example.com", "password123", true)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("44444444-4444-4444-4444-444444444444"))
                .andExpect(jsonPath("$.email").value("admin@example.com"))
                .andExpect(jsonPath("$.isAdmin").value(true))
                .andExpect(jsonPath("$.password").doesNotExist());

        verify(passwordEncoder).encode("password123");
        verify(userRepository).save(any(User.class));
    }

    @Test
    void shouldUpdateUserWithoutChangingPasswordWhenPasswordIsMissing() throws Exception {
        UserRepository userRepository = mock(UserRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminUserController(userRepository, reservationRepository, passwordEncoder)
        ).build();
        UUID userId = UUID.fromString("55555555-5555-5555-5555-555555555555");

        User existingUser = createUser();
        existingUser.setId(userId);
        existingUser.setPassword("old-encoded-password");

        User savedUser = createUser();
        savedUser.setId(userId);
        savedUser.setEmail("updated@example.com");
        savedUser.setPassword("old-encoded-password");
        savedUser.setIsAdmin(true);

        when(userRepository.findById(userId)).thenReturn(Optional.of(existingUser));
        when(userRepository.existsByEmailAndIdNot("updated@example.com", userId)).thenReturn(false);
        when(userRepository.save(existingUser)).thenReturn(savedUser);

        mockMvc.perform(put("/api/admin/users/{id}", userId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(userPayloadWithoutPassword("updated@example.com", true)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("updated@example.com"))
                .andExpect(jsonPath("$.isAdmin").value(true))
                .andExpect(jsonPath("$.password").doesNotExist());

        verify(passwordEncoder, never()).encode(any(String.class));
        verify(userRepository).save(existingUser);
    }

    @Test
    void shouldDeleteUser() throws Exception {
        UserRepository userRepository = mock(UserRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminUserController(userRepository, reservationRepository, passwordEncoder)
        ).build();
        UUID userId = UUID.fromString("66666666-6666-6666-6666-666666666666");

        User existingUser = createUser();
        existingUser.setId(userId);
        when(userRepository.findById(userId)).thenReturn(Optional.of(existingUser));
        when(reservationRepository.existsByUser_Id(userId)).thenReturn(false);

        mockMvc.perform(delete("/api/admin/users/{id}", userId))
                .andExpect(status().isNoContent());

        verify(userRepository).delete(existingUser);
    }

    @Test
    void shouldRejectCreatingUserWithTakenEmail() throws Exception {
        UserRepository userRepository = mock(UserRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminUserController(userRepository, reservationRepository, passwordEncoder)
        ).build();

        when(userRepository.existsByEmail("admin@example.com")).thenReturn(true);

        mockMvc.perform(post("/api/admin/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(userPayload("admin@example.com", "password123", true)))
                .andExpect(status().isConflict());

        verify(userRepository, never()).save(any(User.class));
        verify(passwordEncoder, never()).encode(any(String.class));
    }

    @Test
    void shouldRejectDeletingUserWithReservations() throws Exception {
        UserRepository userRepository = mock(UserRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminUserController(userRepository, reservationRepository, passwordEncoder)
        ).build();
        UUID userId = UUID.fromString("88888888-8888-8888-8888-888888888888");

        User existingUser = createUser();
        existingUser.setId(userId);
        when(userRepository.findById(userId)).thenReturn(Optional.of(existingUser));
        when(reservationRepository.existsByUser_Id(userId)).thenReturn(true);

        mockMvc.perform(delete("/api/admin/users/{id}", userId))
                .andExpect(status().isConflict());

        verify(userRepository, never()).delete(existingUser);
    }

    private User createUser() {
        User user = new User();
        user.setEmail("admin@example.com");
        user.setPassword("encoded-password");
        user.setIsAdmin(false);
        user.setFirstName("Anna");
        user.setLastName("Nowak");
        user.setDateOfBirth(LocalDate.parse("1995-05-10"));
        user.setDrivingLicense(true);
        return user;
    }

    private String userPayload(String email, String password, boolean isAdmin) {
        return """
                {
                  "email": "%s",
                  "password": "%s",
                  "isAdmin": %s,
                  "firstName": "Anna",
                  "lastName": "Nowak",
                  "dateOfBirth": "1995-05-10",
                  "drivingLicense": true
                }
                """.formatted(email, password, isAdmin);
    }

    private String userPayloadWithoutPassword(String email, boolean isAdmin) {
        return """
                {
                  "email": "%s",
                  "isAdmin": %s,
                  "firstName": "Anna",
                  "lastName": "Nowak",
                  "dateOfBirth": "1995-05-10",
                  "drivingLicense": true
                }
                """.formatted(email, isAdmin);
    }
}
