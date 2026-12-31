package com.elms;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.elms.dto.request.AssignManagerRequest;
import com.elms.dto.request.CreateEmployeeRequest;
import com.elms.dto.request.CreateLeaveRequest;
import com.elms.dto.request.LoginRequest;
import com.elms.dto.request.RejectLeaveRequest;
import com.elms.dto.request.UpdateEmployeeRequest;
import com.elms.entity.User;
import com.elms.enums.LeaveType;
import com.elms.enums.Role;
import com.elms.repository.DepartmentRepository;
import com.elms.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ElmsWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private DepartmentRepository departmentRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${app.seed.admin.email}")
    private String adminEmail;

    @Value("${app.seed.admin.password}")
    private String adminPassword;

    private Long engineeringDeptId;

    @BeforeEach
    void setUp() {
        User admin = userRepository.findByEmailIgnoreCase(adminEmail).orElseThrow();
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        userRepository.save(admin);

        engineeringDeptId = departmentRepository.findAllByOrderByNameAsc().stream()
                .filter(d -> "ENG".equals(d.getCode()))
                .findFirst()
                .orElseThrow()
                .getId();
    }

    @Test
    void fullEmployeeLeaveApprovalWorkflow() throws Exception {
        mockMvc.perform(get("/api/v1/employees"))
                .andExpect(status().isUnauthorized());

        String adminToken = login(adminEmail, adminPassword);

        String suffix = String.valueOf(System.nanoTime()).substring(8);
        Long managerId = createEmployee(
                adminToken, "MGR-" + suffix, "priya." + suffix + "@elms.com",
                Role.MANAGER, null);
        Long employeeId = createEmployee(
                adminToken, "EMP-" + suffix, "rohan." + suffix + "@elms.com",
                Role.EMPLOYEE, managerId);

        String employeeToken = login("rohan." + suffix + "@elms.com", "password123");
        String managerToken = login("priya." + suffix + "@elms.com", "password123");

        mockMvc.perform(get("/api/v1/employees")
                        .header("Authorization", "Bearer " + employeeToken))
                .andExpect(status().isForbidden());

        LocalDate start = LocalDate.now();
        LocalDate end = start;
        CreateLeaveRequest leaveReq = new CreateLeaveRequest(
                LeaveType.CASUAL, start, end, "Family event");

        MvcResult submitResult = mockMvc.perform(post("/api/v1/leaves")
                        .header("Authorization", "Bearer " + employeeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(leaveReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andExpect(jsonPath("$.data.totalDays").value(1))
                .andReturn();

        Long leaveId = readData(submitResult).get("id").asLong();

        mockMvc.perform(get("/api/v1/leaves/team/pending")
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].id").value(leaveId));

        mockMvc.perform(patch("/api/v1/leaves/{id}/reject", leaveId)
                        .header("Authorization", "Bearer " + managerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RejectLeaveRequest("   "))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch("/api/v1/leaves/{id}/approve", leaveId)
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"));

        mockMvc.perform(patch("/api/v1/leaves/{id}/cancel", leaveId)
                        .header("Authorization", "Bearer " + employeeToken))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/v1/leave-balances/employee/{id}", employeeId)
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].leaveType").value("CASUAL"))
                .andExpect(jsonPath("$.data[0].usedDays").value(1))
                .andExpect(jsonPath("$.data[0].remainingDays").value(11));

        mockMvc.perform(get("/api/v1/employees")
                        .param("sortBy", "firstName")
                        .param("sortDir", "desc")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/employees")
                        .param("sortBy", "nonExistentField")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Invalid sortBy")));

        mockMvc.perform(get("/api/v1/employees")
                        .param("sortDir", "sideways")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Invalid sortDir")));

        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.type").value("http"))
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"))
                .andExpect(jsonPath("$.paths['/api/v1/auth/login']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/employees']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/leaves/{id}/approve']").exists());

        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.components").doesNotExist());

        mockMvc.perform(post("/api/v1/employees")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid-json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request body"));

        mockMvc.perform(get("/api/v1/employees")
                        .param("search", "rohan." + suffix)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].id").value(employeeId));

        mockMvc.perform(get("/api/v1/employees")
                        .param("search", "%")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(0));

        mockMvc.perform(get("/api/v1/employees")
                        .param("search", "   ")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        UpdateEmployeeRequest updateReq = new UpdateEmployeeRequest(
                "Rohan", "Updated", "8888877777", "Senior Dev", Role.EMPLOYEE, engineeringDeptId, managerId);
        mockMvc.perform(put("/api/v1/employees/{id}", employeeId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.lastName").value("Updated"))
                .andExpect(jsonPath("$.data.designation").value("Senior Dev"));

        Long manager2Id = createEmployee(
                adminToken, "MG2-" + suffix, "mgr2." + suffix + "@elms.com", Role.MANAGER, managerId);
        String manager2Token = login("mgr2." + suffix + "@elms.com", "password123");

        mockMvc.perform(patch("/api/v1/employees/{id}/manager", managerId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AssignManagerRequest(manager2Id))))
                .andExpect(status().isConflict());

        mockMvc.perform(patch("/api/v1/leaves/{id}/reject", leaveId)
                        .header("Authorization", "Bearer " + manager2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RejectLeaveRequest("Not my report"))))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/v1/employees/{id}/manager", employeeId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AssignManagerRequest(manager2Id))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.managerId").value(manager2Id));

        mockMvc.perform(patch("/api/v1/employees/{id}/deactivate", employeeId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(false));

        mockMvc.perform(get("/api/v1/employees/me")
                        .header("Authorization", "Bearer " + employeeToken))
                .andExpect(status().isUnauthorized());

        String empIdemKey = "emp-idem-" + suffix;
        CreateEmployeeRequest idemEmpReq = new CreateEmployeeRequest(
                "IDM-" + suffix, "Idem", "User", "idem." + suffix + "@elms.com",
                "password123", "9999999999", "Dev", LocalDate.now(), Role.EMPLOYEE, engineeringDeptId, managerId);
        MvcResult firstEmp = mockMvc.perform(post("/api/v1/employees")
                        .header("Authorization", "Bearer " + adminToken)
                        .header("Idempotency-Key", empIdemKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(idemEmpReq)))
                .andExpect(status().isCreated())
                .andReturn();
        Long firstEmpId = readData(firstEmp).get("id").asLong();

        mockMvc.perform(post("/api/v1/employees")
                        .header("Authorization", "Bearer " + adminToken)
                        .header("Idempotency-Key", empIdemKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(idemEmpReq)))
                .andExpect(status().isCreated())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                        .string("Idempotent-Replay", "true"))
                .andExpect(jsonPath("$.data.id").value(firstEmpId));

        String idemEmpToken = login("idem." + suffix + "@elms.com", "password123");
        String leaveIdemKey = "leave-idem-" + suffix;
        MvcResult firstLeave = mockMvc.perform(post("/api/v1/leaves")
                        .header("Authorization", "Bearer " + idemEmpToken)
                        .header("Idempotency-Key", leaveIdemKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(leaveReq)))
                .andExpect(status().isCreated())
                .andReturn();
        Long firstLeaveId = readData(firstLeave).get("id").asLong();

        mockMvc.perform(post("/api/v1/leaves")
                        .header("Authorization", "Bearer " + idemEmpToken)
                        .header("Idempotency-Key", leaveIdemKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(leaveReq)))
                .andExpect(status().isCreated())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                        .string("Idempotent-Replay", "true"))
                .andExpect(jsonPath("$.data.id").value(firstLeaveId));
    }

    private String login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                .andExpect(status().isOk())
                .andReturn();
        return readData(result).get("token").asText();
    }

    private Long createEmployee(
            String adminToken, String code, String email, Role role, Long managerId) throws Exception {
        CreateEmployeeRequest request = new CreateEmployeeRequest(
                code, "Test", "User", email, "password123",
                "9999999999", role.name(), LocalDate.now(), role, engineeringDeptId, managerId);

        MvcResult result = mockMvc.perform(post("/api/v1/employees")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        return readData(result).get("id").asLong();
    }

    private JsonNode readData(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("data");
    }
}
