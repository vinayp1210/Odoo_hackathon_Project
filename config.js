/* ============================================
   ASSETFLOW - CONFIGURATION & CONSTANTS
   ============================================ */

// ============================================
// USER ROLES & PERMISSIONS
// ============================================

const ROLES = {
    ADMIN: 'Admin',
    ASSET_MANAGER: 'Asset Manager',
    DEPARTMENT_HEAD: 'Department Head',
    EMPLOYEE: 'Employee',
    AUDITOR: 'Auditor',
    MAINTENANCE: 'Maintenance'
};

const ROLE_DESCRIPTIONS = {
    [ROLES.ADMIN]: 'Full system access and configuration',
    [ROLES.ASSET_MANAGER]: 'Register, allocate assets & approve transfers',
    [ROLES.DEPARTMENT_HEAD]: 'Approve department allocations, book resources',
    [ROLES.EMPLOYEE]: 'View assigned assets and raise requests',
    [ROLES.AUDITOR]: 'Run audits and generate discrepancy reports',
    [ROLES.MAINTENANCE]: 'Manage maintenance requests and repairs'
};

// Role-based permissions
const PERMISSIONS = {
    [ROLES.ADMIN]: {
        createAsset: true,
        editAsset: true,
        deleteAsset: true,
        allocateAsset: true,
        approveAllocation: true,
        approveMaintenance: true,
        createAudit: true,
        generateReports: true,
        manageUsers: true,
        viewAll: true
    },
    [ROLES.ASSET_MANAGER]: {
        createAsset: true,
        editAsset: true,
        deleteAsset: false,
        allocateAsset: true,
        approveAllocation: true,
        approveMaintenance: true,
        createAudit: false,
        generateReports: true,
        manageUsers: false,
        viewAll: true
    },
    [ROLES.DEPARTMENT_HEAD]: {
        createAsset: false,
        editAsset: false,
        deleteAsset: false,
        allocateAsset: false,
        approveAllocation: true,
        approveMaintenance: false,
        createAudit: false,
        generateReports: false,
        manageUsers: false,
        viewAll: false
    },
    [ROLES.EMPLOYEE]: {
        createAsset: false,
        editAsset: false,
        deleteAsset: false,
        allocateAsset: false,
        approveAllocation: false,
        approveMaintenance: false,
        createAudit: false,
        generateReports: false,
        manageUsers: false,
        viewAll: false
    },
    [ROLES.AUDITOR]: {
        createAsset: false,
        editAsset: false,
        deleteAsset: false,
        allocateAsset: false,
        approveAllocation: false,
        approveMaintenance: false,
        createAudit: true,
        generateReports: true,
        manageUsers: false,
        viewAll: true
    },
    [ROLES.MAINTENANCE]: {
        createAsset: false,
        editAsset: false,
        deleteAsset: false,
        allocateAsset: false,
        approveAllocation: false,
        approveMaintenance: false,
        createAudit: false,
        generateReports: false,
        manageUsers: false,
        viewAll: false
    }
};

// ============================================
// ASSET STATUS LIFECYCLE
// ============================================

const ASSET_STATUS = {
    AVAILABLE: 'Available',
    ALLOCATED: 'Allocated',
    RESERVED: 'Reserved',
    UNDER_MAINTENANCE: 'Under Maintenance',
    LOST: 'Lost',
    RETIRED: 'Retired',
    DISPOSED: 'Disposed'
};

// Valid status transitions
const STATUS_TRANSITIONS = {
    [ASSET_STATUS.AVAILABLE]: [
        ASSET_STATUS.ALLOCATED,
        ASSET_STATUS.RESERVED,
        ASSET_STATUS.UNDER_MAINTENANCE,
        ASSET_STATUS.RETIRED
    ],
    [ASSET_STATUS.ALLOCATED]: [
        ASSET_STATUS.AVAILABLE,
        ASSET_STATUS.RESERVED,
        ASSET_STATUS.UNDER_MAINTENANCE,
        ASSET_STATUS.LOST
    ],
    [ASSET_STATUS.RESERVED]: [
        ASSET_STATUS.AVAILABLE,
        ASSET_STATUS.ALLOCATED,
        ASSET_STATUS.UNDER_MAINTENANCE
    ],
    [ASSET_STATUS.UNDER_MAINTENANCE]: [
        ASSET_STATUS.AVAILABLE,
        ASSET_STATUS.ALLOCATED,
        ASSET_STATUS.RETIRED
    ],
    [ASSET_STATUS.LOST]: [
        ASSET_STATUS.RETIRED
    ],
    [ASSET_STATUS.RETIRED]: [
        ASSET_STATUS.DISPOSED
    ],
    [ASSET_STATUS.DISPOSED]: []
};

// ============================================
// MAINTENANCE REQUEST STATUS
// ============================================

const MAINTENANCE_STATUS = {
    PENDING_APPROVAL: 'Pending Approval',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled'
};

const MAINTENANCE_PRIORITY = {
    LOW: 'Low',
    MEDIUM: 'Medium',
    HIGH: 'High',
    CRITICAL: 'Critical'
};

// Priority SLA (in hours)
const SLA_TARGETS = {
    [MAINTENANCE_PRIORITY.LOW]: 72,
    [MAINTENANCE_PRIORITY.MEDIUM]: 48,
    [MAINTENANCE_PRIORITY.HIGH]: 24,
    [MAINTENANCE_PRIORITY.CRITICAL]: 4
};

// ============================================
// BOOKING & RESOURCE MANAGEMENT
// ============================================

const BOOKING_STATUS = {
    CONFIRMED: 'Confirmed',
    PENDING: 'Pending',
    CANCELLED: 'Cancelled',
    COMPLETED: 'Completed'
};

// Default resource list
const DEFAULT_RESOURCES = [
    {
        id: 'RES-001',
        name: 'Meeting Room A',
        capacity: 10,
        category: 'Conference Room'
    },
    {
        id: 'RES-002',
        name: 'Meeting Room B',
        capacity: 8,
        category: 'Conference Room'
    },
    {
        id: 'RES-003',
        name: 'Conference Room',
        capacity: 20,
        category: 'Conference Room'
    },
    {
        id: 'RES-004',
        name: 'Projector 1',
        capacity: 1,
        category: 'Equipment'
    },
    {
        id: 'RES-005',
        name: 'Projector 2',
        capacity: 1,
        category: 'Equipment'
    },
    {
        id: 'RES-006',
        name: 'Video Conference Setup',
        capacity: 50,
        category: 'Technology'
    }
];

// ============================================
// AUDIT MANAGEMENT
// ============================================

const AUDIT_STATUS = {
    PENDING: 'Pending',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    REVIEWED: 'Reviewed'
};

const DISCREPANCY_TYPES = {
    MISSING: 'Missing Asset',
    DAMAGED: 'Damaged/Non-Functional',
    LOCATION_MISMATCH: 'Location Mismatch',
    OWNERSHIP_MISMATCH: 'Ownership Mismatch',
    CONDITION_POOR: 'Poor Condition',
    OTHER: 'Other'
};

// ============================================
// ALLOCATION RULES
// ============================================

const ALLOCATION_RULES = {
    ALLOW_DOUBLE_ALLOCATION: false,
    DEFAULT_ALLOCATION_PERIOD_DAYS: 30,
    ALLOW_SAME_ASSET_TO_DEPT_AND_EMPLOYEE: false,
    TRACK_ALLOCATION_HISTORY: true,
    REQUIRE_RETURN_APPROVAL: false
};

// ============================================
// NOTIFICATION TYPES
// ============================================

const NOTIFICATION_TYPES = {
    OVERDUE_RETURN: 'Overdue Asset Return',
    MAINTENANCE_APPROVAL: 'Maintenance Approval Pending',
    BOOKING_CONFLICT: 'Booking Conflict Detected',
    ASSET_TRANSFER: 'Asset Transferred to You',
    ALLOCATION_APPROVED: 'Asset Allocation Approved',
    MAINTENANCE_COMPLETED: 'Maintenance Completed',
    AUDIT_SCHEDULED: 'Audit Scheduled',
    DISCREPANCY_FOUND: 'Asset Discrepancy Found'
};

const NOTIFICATION_SEVERITY = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical'
};

// ============================================
// VALIDATION RULES
// ============================================

const VALIDATION = {
    // Password requirements
    PASSWORD_MIN_LENGTH: 6,
    PASSWORD_REQUIRE_UPPERCASE: false,
    PASSWORD_REQUIRE_NUMBERS: false,
    PASSWORD_REQUIRE_SPECIAL: false,
    
    // Email format
    EMAIL_VALIDATION_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    
    // Asset serial number format
    SERIAL_NUMBER_MIN_LENGTH: 3,
    SERIAL_NUMBER_MAX_LENGTH: 50,
    
    // Asset cost
    ASSET_COST_MIN: 0,
    ASSET_COST_MAX: 9999999,
    
    // Booking constraints
    MIN_BOOKING_DURATION_MINUTES: 15,
    MAX_BOOKING_DURATION_HOURS: 8,
    MIN_ADVANCE_BOOKING_HOURS: 0,
    MAX_ADVANCE_BOOKING_DAYS: 365
};

// ============================================
// PAGINATION & DISPLAY
// ============================================

const PAGINATION = {
    ITEMS_PER_PAGE: 10,
    MAX_ITEMS_PER_PAGE: 100,
    DEFAULT_SORT_FIELD: 'id',
    DEFAULT_SORT_ORDER: 'asc'
};

const DISPLAY = {
    DATE_FORMAT: 'YYYY-MM-DD',
    TIME_FORMAT: 'HH:mm',
    DATETIME_FORMAT: 'YYYY-MM-DD HH:mm',
    DECIMAL_PLACES: 2,
    TIMEZONE: 'UTC'
};

// ============================================
// API CONFIGURATION
// ============================================

const API_CONFIG = {
    // Base URL for API calls
    // Replace with your backend URL
    BASE_URL: 'http://localhost:5000/api',
    
    // Timeout for API requests (ms)
    TIMEOUT: 30000,
    
    // Retry configuration
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000,
    
    // Endpoints (relative to BASE_URL)
    ENDPOINTS: {
        AUTH: {
            LOGIN: '/auth/login',
            LOGOUT: '/auth/logout',
            SIGNUP: '/auth/signup',
            REFRESH: '/auth/refresh',
            VERIFY: '/auth/verify'
        },
        ASSETS: {
            LIST: '/assets',
            CREATE: '/assets',
            GET: '/assets/:id',
            UPDATE: '/assets/:id',
            DELETE: '/assets/:id',
            SEARCH: '/assets/search'
        },
        ALLOCATIONS: {
            LIST: '/allocations',
            CREATE: '/allocations',
            GET: '/allocations/:id',
            UPDATE: '/allocations/:id',
            HISTORY: '/allocations/:assetId/history',
            TRANSFER: '/allocations/:id/transfer'
        },
        BOOKINGS: {
            LIST: '/bookings',
            CREATE: '/bookings',
            GET: '/bookings/:id',
            CANCEL: '/bookings/:id/cancel',
            CHECK_CONFLICT: '/bookings/conflicts'
        },
        MAINTENANCE: {
            LIST: '/maintenance',
            CREATE: '/maintenance',
            GET: '/maintenance/:id',
            APPROVE: '/maintenance/:id/approve',
            REJECT: '/maintenance/:id/reject',
            UPDATE_STATUS: '/maintenance/:id/status'
        },
        AUDIT: {
            CYCLES: '/audit/cycles',
            START: '/audit/cycles/start',
            GET: '/audit/:id',
            REPORT: '/audit/:id/report',
            DISCREPANCIES: '/audit/:id/discrepancies'
        },
        REPORTS: {
            GENERATE: '/reports/generate',
            ASSET_STATUS: '/reports/asset-status',
            ALLOCATION: '/reports/allocation',
            MAINTENANCE: '/reports/maintenance',
            KPI: '/reports/kpi'
        },
        USERS: {
            LIST: '/users',
            CREATE: '/users',
            GET: '/users/:id',
            UPDATE: '/users/:id',
            DELETE: '/users/:id'
        },
        DEPARTMENTS: {
            LIST: '/departments',
            CREATE: '/departments',
            GET: '/departments/:id',
            UPDATE: '/departments/:id'
        },
        CATEGORIES: {
            LIST: '/categories',
            CREATE: '/categories',
            GET: '/categories/:id',
            UPDATE: '/categories/:id'
        }
    }
};

// ============================================
// THEME COLORS
// ============================================

const THEME = {
    PRIMARY: '#10b981',
    PRIMARY_DARK: '#059669',
    PRIMARY_LIGHT: '#d1fae5',
    SECONDARY: '#6b7280',
    SUCCESS: '#10b981',
    WARNING: '#f59e0b',
    DANGER: '#ef4444',
    INFO: '#3b82f6',
    
    // Status color mapping
    STATUS_COLORS: {
        [ASSET_STATUS.AVAILABLE]: '#10b981',
        [ASSET_STATUS.ALLOCATED]: '#3b82f6',
        [ASSET_STATUS.RESERVED]: '#f59e0b',
        [ASSET_STATUS.UNDER_MAINTENANCE]: '#f59e0b',
        [ASSET_STATUS.LOST]: '#ef4444',
        [ASSET_STATUS.RETIRED]: '#6b7280',
        [ASSET_STATUS.DISPOSED]: '#6b7280'
    },
    
    // Priority color mapping
    PRIORITY_COLORS: {
        [MAINTENANCE_PRIORITY.LOW]: '#10b981',
        [MAINTENANCE_PRIORITY.MEDIUM]: '#f59e0b',
        [MAINTENANCE_PRIORITY.HIGH]: '#ef4444',
        [MAINTENANCE_PRIORITY.CRITICAL]: '#7c2d12'
    }
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Check if user has permission for action
 * @param {string} role - User role
 * @param {string} action - Action to check
 * @returns {boolean}
 */
function hasPermission(role, action) {
    const rolePermissions = PERMISSIONS[role];
    if (!rolePermissions) return false;
    return rolePermissions[action] === true;
}

/**
 * Check if status transition is valid
 * @param {string} currentStatus - Current asset status
 * @param {string} newStatus - Target asset status
 * @returns {boolean}
 */
function isValidStatusTransition(currentStatus, newStatus) {
    const validTransitions = STATUS_TRANSITIONS[currentStatus] || [];
    return validTransitions.includes(newStatus);
}

/**
 * Get SLA target for maintenance request
 * @param {string} priority - Priority level
 * @returns {number} Hours
 */
function getSLATarget(priority) {
    return SLA_TARGETS[priority] || SLA_TARGETS[MAINTENANCE_PRIORITY.MEDIUM];
}

/**
 * Check if time slots overlap
 * @param {string} start1 - First slot start time (HH:mm)
 * @param {string} end1 - First slot end time (HH:mm)
 * @param {string} start2 - Second slot start time (HH:mm)
 * @param {string} end2 - Second slot end time (HH:mm)
 * @returns {boolean}
 */
function checkTimeOverlap(start1, end1, start2, end2) {
    return start1 < end2 && end1 > start2;
}

/**
 * Calculate days until overdue
 * @param {string} dueDate - Due date (ISO format)
 * @returns {number} Days (negative if overdue)
 */
function daysUntilDue(dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// ============================================
// MOCK DATA GENERATORS
// ============================================

/**
 * Generate mock asset
 * @returns {object}
 */
function generateMockAsset(index) {
    const categories = ['Laptops', 'Desktops', 'Printers', 'Monitors', 'Furniture'];
    return {
        id: `AST-${String(1000 + index).slice(-3)}`,
        name: `Asset ${index}`,
        category: categories[index % categories.length],
        serialNumber: `SN${String(100000 + index).slice(-5)}`,
        status: Object.values(ASSET_STATUS)[index % 7],
        cost: Math.floor(Math.random() * 5000) + 500,
        purchaseDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1)
    };
}

/**
 * Generate mock department
 * @returns {object}
 */
function generateMockDepartment(index) {
    const deptNames = ['IT', 'Finance', 'HR', 'Operations', 'Sales', 'Marketing'];
    return {
        id: `DEPT-${String(100 + index).slice(-2)}`,
        name: deptNames[index % deptNames.length],
        head: `Head ${index}`,
        employeeCount: Math.floor(Math.random() * 30) + 5
    };
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ROLES,
        ASSET_STATUS,
        MAINTENANCE_STATUS,
        PERMISSIONS,
        API_CONFIG,
        VALIDATION,
        hasPermission,
        isValidStatusTransition,
        checkTimeOverlap
    };
}
