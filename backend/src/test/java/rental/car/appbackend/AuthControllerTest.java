package rental.car.appbackend;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import rental.car.appbackend.dto.AuthRequest;
import rental.car.appbackend.dto.AuthResponse;
import rental.car.appbackend.service.AuthService;

import java.time.LocalDate;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthControllerTest {

    @Test
    void shouldReturnTokenForValidCredentials() throws Exception {
        AuthService authService = mock(AuthService.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new AuthController(authService)).build();

        AuthResponse response = new AuthResponse(
                "jwt-token",
                UUID.fromString("11111111-1111-1111-1111-111111111111"),
                "user@example.com",
                "Jan",
                "Kowalski",
                 LocalDate.of(2000, 4, 24),
                true,
                false
        );

        when(authService.authenticate(eq(new AuthRequest("user@example.com", "password123"))))
                .thenReturn(response);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "user@example.com",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("jwt-token"))
                .andExpect(jsonPath("$.email").value("user@example.com"));
    }
}
