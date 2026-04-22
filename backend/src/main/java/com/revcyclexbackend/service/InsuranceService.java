package com.revcyclexbackend.service;

import com.revcyclexbackend.dto.response.InsuranceResponse;
import com.revcyclexbackend.entity.Insurance;
import com.revcyclexbackend.exception.ResourceNotFoundException;
import com.revcyclexbackend.repository.InsuranceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InsuranceService {

    private final InsuranceRepository insuranceRepository;

    public List<InsuranceResponse> getInsuranceByPatient(Long patientId) {
        return insuranceRepository.findByPatient_PatientIdAndIsDeletedFalse(patientId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public InsuranceResponse getById(Long id) {
        Insurance insurance = insuranceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Insurance not found: " + id));
        return toResponse(insurance);
    }

    public InsuranceResponse toResponse(Insurance i) {
        InsuranceResponse r = new InsuranceResponse();
        r.setInsuranceId(i.getInsuranceId());
        r.setPatientId(i.getPatient().getPatientId());
        r.setPatientName(i.getPatient().getName());
        r.setPayerId(i.getPayer().getPayerId());
        r.setPayerName(i.getPayer().getPayerName());
        r.setPolicyNumber(i.getPolicyNumber());
        r.setCoverageDetails(i.getCoverageDetails());
        r.setCoverageLimit(i.getCoverageLimit());
        r.setEligibilityStatus(i.getEligibilityStatus());
        r.setCreatedAt(i.getCreatedAt());
        return r;
    }
}