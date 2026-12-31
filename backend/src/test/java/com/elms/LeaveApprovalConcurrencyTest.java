package com.elms;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.elms.entity.Department;
import com.elms.entity.Employee;
import com.elms.entity.LeaveBalance;
import com.elms.entity.LeaveRequest;
import com.elms.entity.User;
import com.elms.enums.LeaveStatus;
import com.elms.enums.LeaveType;
import com.elms.enums.Role;
import com.elms.exception.BusinessRuleException;
import com.elms.repository.DepartmentRepository;
import com.elms.repository.EmployeeRepository;
import com.elms.repository.LeaveBalanceRepository;
import com.elms.repository.LeaveRequestRepository;
import com.elms.repository.UserRepository;
import com.elms.security.CustomUserDetails;
import com.elms.service.LeaveRequestService;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class LeaveApprovalConcurrencyTest {

    @Autowired
    private LeaveRequestService leaveRequestService;
    @Autowired
    private LeaveRequestRepository leaveRequestRepository;
    @Autowired
    private LeaveBalanceRepository leaveBalanceRepository;
    @Autowired
    private EmployeeRepository employeeRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private DepartmentRepository departmentRepository;

    @Test
    void concurrentApprovalOfSameRequestDeductsBalanceOnlyOnce() throws Exception {
        TestSetup setup = createEmployeeAndManager(12);
        LeaveRequest leave = savePendingLeave(setup.employee(), LeaveType.CASUAL, 3);

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger successes = new AtomicInteger();
        AtomicInteger failures = new AtomicInteger();

        try {
            Runnable task = () -> {
                await(start);
                try {
                    leaveRequestService.approveLeave(leave.getId(), setup.managerPrincipal());
                    successes.incrementAndGet();
                } catch (RuntimeException ex) {
                    failures.incrementAndGet();
                }
            };

            Future<?> f1 = pool.submit(task);
            Future<?> f2 = pool.submit(task);
            start.countDown();
            f1.get();
            f2.get();
        } finally {
            pool.shutdown();
        }

        LeaveBalance balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeAndLeaveYear(
                        setup.employee().getId(), LeaveType.CASUAL, LocalDate.now().getYear())
                .orElseThrow();
        LeaveRequest updated = leaveRequestRepository.findById(leave.getId()).orElseThrow();

        assertThat(successes.get()).isEqualTo(1);
        assertThat(failures.get()).isEqualTo(1);
        assertThat(balance.getUsedDays()).isEqualTo(3);
        assertThat(balance.getRemainingDays()).isEqualTo(9);
        assertThat(updated.getStatus()).isEqualTo(LeaveStatus.APPROVED);
    }

    @Test
    void concurrentCompetingRequestsNeverCreateNegativeBalance() throws Exception {
        TestSetup setup = createEmployeeAndManager(5);
        LeaveRequest leave1 = savePendingLeave(setup.employee(), LeaveType.CASUAL, 4);
        LeaveRequest leave2 = savePendingLeave(setup.employee(), LeaveType.CASUAL, 4);

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger successes = new AtomicInteger();
        AtomicInteger failures = new AtomicInteger();

        try {
            List<Long> ids = List.of(leave1.getId(), leave2.getId());
            List<? extends Future<?>> futures = ids.stream()
                    .map(id -> pool.submit(() -> {
                        await(start);
                        try {
                            leaveRequestService.approveLeave(id, setup.managerPrincipal());
                            successes.incrementAndGet();
                        } catch (RuntimeException ex) {
                            failures.incrementAndGet();
                        }
                    }))
                    .toList();
            start.countDown();
            for (Future<?> f : futures) {
                f.get();
            }
        } finally {
            pool.shutdown();
        }

        LeaveBalance balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeAndLeaveYear(
                        setup.employee().getId(), LeaveType.CASUAL, LocalDate.now().getYear())
                .orElseThrow();

        assertThat(successes.get()).isEqualTo(1);
        assertThat(failures.get()).isEqualTo(1);
        assertThat(balance.getUsedDays()).isEqualTo(4);
        assertThat(balance.getRemainingDays()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void insufficientBalanceRollsBackApprovalAndKeepsPending() {
        TestSetup setup = createEmployeeAndManager(2);
        LeaveRequest leave = savePendingLeave(setup.employee(), LeaveType.CASUAL, 4);

        assertThatThrownBy(() -> leaveRequestService.approveLeave(leave.getId(), setup.managerPrincipal()))
                .isInstanceOf(BusinessRuleException.class);

        LeaveBalance balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeAndLeaveYear(
                        setup.employee().getId(), LeaveType.CASUAL, LocalDate.now().getYear())
                .orElseThrow();
        LeaveRequest unchanged = leaveRequestRepository.findById(leave.getId()).orElseThrow();

        assertThat(balance.getUsedDays()).isEqualTo(0);
        assertThat(balance.getRemainingDays()).isEqualTo(2);
        assertThat(unchanged.getStatus()).isEqualTo(LeaveStatus.PENDING);
    }

    @Test
    void concurrentCancelAndApproveLeavesConsistentState() throws Exception {
        TestSetup setup = createEmployeeAndManager(10);
        LeaveRequest leave = savePendingLeave(setup.employee(), LeaveType.CASUAL, 3);
        CustomUserDetails empPrincipal = new CustomUserDetails(
                setup.employee().getUser().getId(),
                setup.employee().getId(),
                setup.employee().getUser().getEmail(),
                setup.employee().getUser().getPasswordHash(),
                Role.EMPLOYEE,
                true);

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger successes = new AtomicInteger();
        AtomicInteger failures = new AtomicInteger();

        try {
            Future<?> approveFuture = pool.submit(() -> {
                await(start);
                try {
                    leaveRequestService.approveLeave(leave.getId(), setup.managerPrincipal());
                    successes.incrementAndGet();
                } catch (RuntimeException ex) {
                    failures.incrementAndGet();
                }
            });
            Future<?> cancelFuture = pool.submit(() -> {
                await(start);
                try {
                    leaveRequestService.cancelLeave(leave.getId(), empPrincipal);
                    successes.incrementAndGet();
                } catch (RuntimeException ex) {
                    failures.incrementAndGet();
                }
            });
            start.countDown();
            approveFuture.get();
            cancelFuture.get();
        } finally {
            pool.shutdown();
        }

        LeaveBalance balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeAndLeaveYear(
                        setup.employee().getId(), LeaveType.CASUAL, LocalDate.now().getYear())
                .orElseThrow();
        LeaveRequest finalState = leaveRequestRepository.findById(leave.getId()).orElseThrow();

        assertThat(successes.get()).isEqualTo(1);
        assertThat(failures.get()).isEqualTo(1);
        if (finalState.getStatus() == LeaveStatus.APPROVED) {
            assertThat(balance.getUsedDays()).isEqualTo(3);
        } else {
            assertThat(finalState.getStatus()).isEqualTo(LeaveStatus.CANCELLED);
            assertThat(balance.getUsedDays()).isEqualTo(0);
        }
    }

    private TestSetup createEmployeeAndManager(int casualTotalDays) {
        String tag = String.valueOf(System.nanoTime());
        Department dept = departmentRepository.findAllByOrderByNameAsc().get(0);

        User mgrUser = userRepository.save(new User("mgr." + tag + "@elms.com", "hash", Role.MANAGER));
        Employee manager = new Employee();
        manager.setEmployeeCode("M-" + tag.substring(Math.max(0, tag.length() - 8)));
        manager.setFirstName("Mgr");
        manager.setLastName("One");
        manager.setDesignation("Lead");
        manager.setJoinDate(LocalDate.now());
        manager.setActive(true);
        manager.setUser(mgrUser);
        manager.setDepartment(dept);
        manager = employeeRepository.save(manager);

        User empUser = userRepository.save(new User("emp." + tag + "@elms.com", "hash", Role.EMPLOYEE));
        Employee employee = new Employee();
        employee.setEmployeeCode("E-" + tag.substring(Math.max(0, tag.length() - 8)));
        employee.setFirstName("Emp");
        employee.setLastName("One");
        employee.setDesignation("Dev");
        employee.setJoinDate(LocalDate.now());
        employee.setActive(true);
        employee.setUser(empUser);
        employee.setDepartment(dept);
        employee.setManager(manager);
        employee = employeeRepository.save(employee);

        leaveBalanceRepository.save(
                new LeaveBalance(employee, LeaveType.CASUAL, LocalDate.now().getYear(), casualTotalDays));

        CustomUserDetails mgrPrincipal = new CustomUserDetails(
                mgrUser.getId(), manager.getId(), mgrUser.getEmail(), mgrUser.getPasswordHash(), Role.MANAGER, true);
        return new TestSetup(employee, mgrPrincipal);
    }

    private LeaveRequest savePendingLeave(Employee employee, LeaveType type, int days) {
        LocalDate start = LocalDate.now();
        LeaveRequest lr = new LeaveRequest();
        lr.setEmployee(employee);
        lr.setLeaveType(type);
        lr.setStartDate(start);
        lr.setEndDate(start.plusDays(days - 1));
        lr.setTotalDays(days);
        lr.setReason("Concurrency test");
        lr.setStatus(LeaveStatus.PENDING);
        return leaveRequestRepository.save(lr);
    }

    private void await(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new RuntimeException(ex);
        }
    }

    private record TestSetup(Employee employee, CustomUserDetails managerPrincipal) {
    }
}
