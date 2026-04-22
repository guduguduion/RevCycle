package com.revcyclexbackend.service;

import com.revcyclexbackend.dto.request.CreateUserRequest;
import com.revcyclexbackend.dto.request.UpdateUserRequest;
import com.revcyclexbackend.dto.response.UserResponse;
import com.revcyclexbackend.entity.Role;
import com.revcyclexbackend.entity.User;
import com.revcyclexbackend.exception.BadRequestException;
import com.revcyclexbackend.exception.ResourceNotFoundException;
import com.revcyclexbackend.repository.RoleRepository;
import com.revcyclexbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public UserResponse createUser(CreateUserRequest request, Long createdBy) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already in use: " + request.getEmail());
        }
        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + request.getRoleId()));

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setIsActive(true);
        user.setCreatedBy(createdBy);
        user.setUpdatedBy(createdBy);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        User saved = userRepository.save(user);
        auditLogService.log(createdBy, "USER", saved.getUserId(), "CREATE", null, saved.getEmail());
        return toResponse(saved);
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        return toResponse(user);
    }

    public UserResponse updateUser(Long userId, UpdateUserRequest request, Long updatedBy) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        if (!user.getEmail().equals(request.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already in use: " + request.getEmail());
        }

        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + request.getRoleId()));

        String oldValue = "name=" + user.getName() + ", email=" + user.getEmail()
                + ", phone=" + user.getPhone() + ", role=" + user.getRole().getRoleName();

        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setRole(role);
        user.setUpdatedBy(updatedBy);
        user.setUpdatedAt(LocalDateTime.now());

        User saved = userRepository.save(user);
        String newValue = "name=" + saved.getName() + ", email=" + saved.getEmail()
                + ", phone=" + saved.getPhone() + ", role=" + saved.getRole().getRoleName();
        auditLogService.log(updatedBy, "USER", userId, "UPDATE", oldValue, newValue);
        return toResponse(saved);
    }

    public UserResponse toggleUserActive(Long userId, Long updatedBy) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        boolean currentStatus = user.getIsActive();
        boolean newStatus = !currentStatus;

        user.setIsActive(newStatus);
        user.setUpdatedBy(updatedBy);
        user.setUpdatedAt(LocalDateTime.now());
        User saved = userRepository.save(user);
        auditLogService.log(updatedBy, "USER", userId, "STATUS_CHANGE",
                "isActive=" + currentStatus, "isActive=" + newStatus);
        return toResponse(saved);
    }

    public List<UserResponse> getUsersByRole(String roleName) {
        return userRepository.findByRole_RoleName(roleName).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public UserResponse toResponse(User u) {
        UserResponse r = new UserResponse();
        r.setUserId(u.getUserId());
        r.setName(u.getName());
        r.setEmail(u.getEmail());
        r.setPhone(u.getPhone());
        r.setRoleName(u.getRole().getRoleName());
        r.setIsActive(u.getIsActive());
        r.setCreatedAt(u.getCreatedAt());
        return r;
    }
}
