package rental.car.appbackend;

import org.springframework.web.server.ResponseStatusException;
import rental.car.appbackend.dto.AuthResponse;
import rental.car.appbackend.dto.AuthRequest;
import rental.car.appbackend.model.User;
import rental.car.appbackend.repository.UserRepository;
import rental.car.appbackend.service.AuthService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthService authService;

    public UserController(UserRepository userRepository, PasswordEncoder passwordEncoder, AuthService authService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authService = authService;
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody AuthRequest request) {
        return authService.authenticate(request);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse createUser(@Valid @RequestBody User user) {
        if (!user.getDrivingLicense()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Do rejestracji wymagane jest posiadanie prawa jazdy."
            );
        }

        user.setIsAdmin(false);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User savedUser = userRepository.save(user);
        return authService.createAuthResponse(savedUser);
    }
}
