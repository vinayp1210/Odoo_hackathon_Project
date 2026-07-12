/* ============================================
   ASSETFLOW - AUTHENTICATION MODULE
   ============================================ */

// Mock user database for demo purposes
const mockUsers = {
    'admin@assetflow.com': {
        password: 'admin123',
        name: 'Admin User',
        role: 'Admin',
        department: 'IT'
    },
    'manager@assetflow.com': {
        password: 'manager123',
        name: 'Asset Manager',
        role: 'Asset Manager',
        department: 'IT'
    },
    'head@assetflow.com': {
        password: 'head123',
        name: 'Department Head',
        role: 'Department Head',
        department: 'Finance'
    },
    'employee@assetflow.com': {
        password: 'emp123',
        name: 'John Doe',
        role: 'Employee',
        department: 'Sales'
    },
    'auditor@assetflow.com': {
        password: 'auditor123',
        name: 'Audit Manager',
        role: 'Auditor',
        department: 'Operations'
    },
    'maintenance@assetflow.com': {
        password: 'maint123',
        name: 'Maintenance Staff',
        role: 'Maintenance',
        department: 'Operations'
    }
};

// Portal descriptions
const portalDescriptions = {
    'Admin': 'Full system access, manage users, configure settings',
    'Asset Manager': 'Register/allocate assets, approve transfers & maintenance',
    'Department Head': 'Approve department allocations, book resources',
    'Employee': 'View assigned assets, raise requests',
    'Auditor': 'Run audits and generate discrepancy reports',
    'Maintenance': 'Manage maintenance requests and repairs'
};

let currentPortal = null;

// ============================================
// Portal Selection
// ============================================

function goToLogin(portal) {
    currentPortal = portal;
    
    // Hide portal selection, show login
    document.getElementById('portal-selection').classList.remove('active');
    document.getElementById('login-form-screen').classList.add('active');
    
    // Show role info
    const roleInfo = document.getElementById('login-role-info');
    roleInfo.innerHTML = `
        <strong>Portal:</strong> ${portal}<br>
        <em>${portalDescriptions[portal]}</em>
    `;
    
    // Clear form
    document.getElementById('loginForm').reset();
    document.getElementById('login-error').style.display = 'none';
}

function backToPortals() {
    // Hide all screens
    document.getElementById('portal-selection').classList.add('active');
    document.getElementById('login-form-screen').classList.remove('active');
    document.getElementById('signup-screen').classList.remove('active');
    
    // Clear forms
    document.getElementById('loginForm').reset();
    document.getElementById('signupForm').reset();
    currentPortal = null;
}

// ============================================
// Login Handler
// ============================================

function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    const errorDiv = document.getElementById('login-error');
    
    // Validate user
    const user = mockUsers[email];
    
    if (!user) {
        showError(errorDiv, 'Email not found');
        return;
    }
    
    if (user.password !== password) {
        showError(errorDiv, 'Invalid password');
        return;
    }
    
    if (user.role !== currentPortal && currentPortal !== 'Admin') {
        showError(errorDiv, `This account is for ${user.role} role, not ${currentPortal}`);
        return;
    }
    
    // Store session
    const session = {
        email: email,
        name: user.name,
        role: user.role,
        department: user.department,
        loginTime: new Date().toISOString()
    };
    
    if (remember) {
        localStorage.setItem('assetflow_session', JSON.stringify(session));
    } else {
        sessionStorage.setItem('assetflow_session', JSON.stringify(session));
    }
    
    // Redirect to app
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

// ============================================
// Signup Handler
// ============================================

function goToSignup() {
    // Hide login, show signup
    document.getElementById('login-form-screen').classList.remove('active');
    document.getElementById('signup-screen').classList.add('active');
    
    document.getElementById('signupForm').reset();
    document.getElementById('signup-error').style.display = 'none';
}

function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('fullname').value;
    const email = document.getElementById('signup-email').value;
    const department = document.getElementById('department').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const errorDiv = document.getElementById('signup-error');
    
    // Validation
    if (password !== confirmPassword) {
        showError(errorDiv, 'Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        showError(errorDiv, 'Password must be at least 6 characters');
        return;
    }
    
    if (mockUsers[email]) {
        showError(errorDiv, 'Email already registered');
        return;
    }
    
    // Add user to mock database (in real app, this would be sent to server)
    mockUsers[email] = {
        password: password,
        name: name,
        role: 'Employee',
        department: department
    };
    
    // Show success and redirect to login
    showSuccessMessage('Account created successfully! Redirecting to login...');
    
    setTimeout(() => {
        document.getElementById('signup-screen').classList.remove('active');
        document.getElementById('login-form-screen').classList.add('active');
        currentPortal = 'Employee';
        document.getElementById('email').value = email;
        document.getElementById('loginForm').reset();
        document.getElementById('email').value = email;
    }, 1500);
}

// ============================================
// Helper Functions
// ============================================

function showError(element, message) {
    element.textContent = message;
    element.style.display = 'block';
}

function showSuccessMessage(message) {
    // You can use a toast notification here
    console.log('Success:', message);
    alert(message);
}

// ============================================
// Session Management
// ============================================

function getSession() {
    // Try to get session from localStorage first (remember me)
    let session = localStorage.getItem('assetflow_session');
    if (session) {
        return JSON.parse(session);
    }
    
    // Try sessionStorage
    session = sessionStorage.getItem('assetflow_session');
    if (session) {
        return JSON.parse(session);
    }
    
    return null;
}

function clearSession() {
    localStorage.removeItem('assetflow_session');
    sessionStorage.removeItem('assetflow_session');
}

// ============================================
// Page Load
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Check if already logged in
    const session = getSession();
    if (session && window.location.pathname.includes('login.html')) {
        window.location.href = 'index.html';
        return;
    }
    
    // If on app page but not logged in, redirect to login
    if (!session && window.location.pathname.includes('index.html')) {
        window.location.href = 'login.html';
        return;
    }
    
    // Initialize portal selection on login page
    if (window.location.pathname.includes('login.html')) {
        const portalSelection = document.getElementById('portal-selection');
        if (portalSelection) {
            portalSelection.classList.add('active');
        }
    }
});

// ============================================
// Test Credentials Display
// ============================================

// Create a credentials helper (optional, remove in production)
function showTestCredentials() {
    console.log('=== TEST CREDENTIALS ===');
    console.log('Admin: admin@assetflow.com / admin123');
    console.log('Asset Manager: manager@assetflow.com / manager123');
    console.log('Department Head: head@assetflow.com / head123');
    console.log('Employee: employee@assetflow.com / emp123');
    console.log('Auditor: auditor@assetflow.com / auditor123');
    console.log('Maintenance: maintenance@assetflow.com / maint123');
}

// Show credentials on login page load
if (window.location.pathname.includes('login.html')) {
    showTestCredentials();
}
