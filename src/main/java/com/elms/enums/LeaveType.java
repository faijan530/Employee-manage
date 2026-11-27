package com.elms.enums;

public enum LeaveType {
    CASUAL(12),
    SICK(10),
    EARNED(15);

    private final int defaultAnnualQuota;

    LeaveType(int defaultAnnualQuota) {
        this.defaultAnnualQuota = defaultAnnualQuota;
    }

    public int getDefaultAnnualQuota() {
        return defaultAnnualQuota;
    }
}
