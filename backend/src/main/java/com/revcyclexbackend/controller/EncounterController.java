package com.revcyclexbackend.controller;

import com.revcyclexbackend.dto.request.EncounterRequest;
import com.revcyclexbackend.dto.response.ApiResponse;
import com.revcyclexbackend.dto.response.EncounterResponse;
import com.revcyclexbackend.dto.response.PatientInsuranceResponse;
import com.revcyclexbackend.service.EncounterService;
import com.revcyclexbackend.util.SecurityHelper;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/encounters")
@PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'MEDICAL_CODER')")
@RequiredArgsConstructor
public class EncounterController {

    private final EncounterService encounterService;
    private final SecurityHelper securityHelper;

     @GetMapping("/patients-for-selection")
    public ResponseEntity<ApiResponse<List<PatientInsuranceResponse>>> getPatientsForSelection() {
        return ResponseEntity.ok(ApiResponse.success("Patients available for encounter registration",
                encounterService.getAvailablePatientsForEncounter()));
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<EncounterResponse>> create(@Valid @RequestBody EncounterRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Encounter created",
                encounterService.createEncounter(request, securityHelper.getCurrentUserId())));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<EncounterResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(encounterService.getAllEncounters()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EncounterResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(encounterService.getById(id)));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<ApiResponse<List<EncounterResponse>>> getByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(ApiResponse.success(encounterService.getByPatient(patientId)));
    }

}
