package com.awesomepizza.rest;

import java.util.Map;

import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "${app.cross.origin}")
public class AuthController {


  @PostMapping("/login")
  @Operation(summary = "Login for EMPLOYEE")
  public ResponseEntity<Map<String, Object>> login(Authentication authentication) {
    return ResponseEntity.ok(
        Map.of(
            "authenticated", true,
            "username", authentication.getName(),
            "role", authentication.getAuthorities().iterator().next().getAuthority()));
  }
}

