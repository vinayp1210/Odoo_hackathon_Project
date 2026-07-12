/* ============================================
   ASSETFLOW - MAIN APPLICATION MODULE
   ============================================ */

// ============================================
// Global State
// ============================================

let appState = {
    currentPage: 'dashboard',
    currentUser: null,
    assets: [],
    bookings: [],
    maintenanceRequests: [],
    allocations: [],
    employees: [],
    departments: [],
    categories: []
};

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const session = getSession();
    if (!session) {
        window.location.href = 'login.html';
        return;
    }
    
    // Set current user
    appState.currentUser = session;
    
    // Initialize UI
    initializeUI();
    
    // Load mock data
    loadMockData();
    
    // Set role-based visibility
    setRoleBasedAccess(session.role);
    
    // Navigate to dashboard
    navigateTo('dashboard');
});

// ============================================
// UI Initialization
// ============================================

function initializeUI() {
    const user = appState.currentUser;
    
    // Set user info in sidebar
    document.getElementById('user-name').textContent = user.name;
    document.getElementById('user-role').textContent = user.role;
    
    // Set page title
    document.getElementById('page-title').textContent = 'Dashboard';
}

// ============================================
// Session Management (from auth.js)
// ============================================

function getSession() {
    let session = localStorage.getItem('assetflow_session');
    if (session) {
        return JSON.parse(session);
    }
    
    session = sessionStorage.getItem('assetflow_session');
    if (session) {
        return JSON.parse(session);
    }
    
    return null;
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('assetflow_session');
        sessionStorage.removeItem('assetflow_session');
        window.location.href = 'login.html';
    }
}

// ============================================
// Role-Based Access Control
// ============================================

function setRoleBasedAccess(role) {
    const user = appState.currentUser;
    
    // Organization section - only for Admin and Asset Manager
    const orgSection = document.getElementById('org-section');
    if (['Admin', 'Asset Manager'].includes(role)) {
        orgSection.style.display = 'block';
    }
    
    // Audit section - only for Admin and Auditor
    const auditSection = document.getElementById('audit-section');
    if (['Admin', 'Auditor'].includes(role)) {
        auditSection.style.display = 'block';
    }
    
    // Asset registration button
    const addAssetBtn = document.getElementById('add-asset-btn');
    if (addAssetBtn) {
        if (['Admin', 'Asset Manager'].includes(role)) {
            addAssetBtn.style.display = 'block';
        } else {
            addAssetBtn.style.display = 'none';
        }
    }
    
    // Quick action buttons
    const quickActionAsset = document.getElementById('quick-action-asset');
    if (quickActionAsset) {
        if (['Admin', 'Asset Manager'].includes(role)) {
            quickActionAsset.style.display = 'block';
        } else {
            quickActionAsset.style.display = 'none';
        }
    }
    
    const quickActionApprove = document.getElementById('quick-action-approve');
    if (quickActionApprove) {
        if (['Admin', 'Asset Manager', 'Department Head'].includes(role)) {
            quickActionApprove.style.display = 'block';
        } else {
            quickActionApprove.style.display = 'none';
        }
    }
}

// ============================================
// Navigation
// ============================================

function navigateTo(page) {
    appState.currentPage = page;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const activeNav = document.querySelector(`[onclick="navigateTo('${page}')"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    
    // Show current page
    const currentPageElement = document.getElementById(`${page}-page`);
    if (currentPageElement) {
        currentPageElement.classList.add('active');
    }
    
    // Update page title
    const pageTitle = page.charAt(0).toUpperCase() + page.slice(1).replace('-', ' ');
    document.getElementById('page-title').textContent = pageTitle;
    
    // Scroll to top
    document.querySelector('.content-wrapper').scrollTop = 0;
    
    // Load page-specific data
    loadPageData(page);
}

// ============================================
// Page Data Loading
// ============================================

function loadPageData(page) {
    switch(page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'assets':
            loadAssetsPage();
            break;
        case 'allocation':
            loadAllocationPage();
            break;
        case 'booking':
            loadBookingPage();
            break;
        case 'maintenance':
            loadMaintenancePage();
            break;
        case 'maintenance-approval':
            loadMaintenanceApprovalPage();
            break;
        case 'audit':
            loadAuditPage();
            break;
        case 'departments':
            loadDepartmentsPage();
            break;
        case 'employees':
            loadEmployeesPage();
            break;
        case 'categories':
            loadCategoriesPage();
            break;
        case 'kpi':
            loadKPIDashboard();
            break;
        case 'notifications':
            loadNotificationsPage();
            break;
    }
}

// ============================================
// Dashboard
// ============================================

function loadDashboard() {
    // Update KPI cards
    updateKPICards();
}

function updateKPICards() {
    const availableCount = appState.assets.filter(a => a.status === 'Available').length;
    const allocatedCount = appState.assets.filter(a => a.status === 'Allocated').length;
    const maintenanceCount = appState.assets.filter(a => a.status === 'Under Maintenance').length;
    const overdueCount = appState.allocations.filter(a => new Date(a.dueDate) < new Date()).length;
    
    document.querySelector('#kpi-available .kpi-value').textContent = availableCount;
    document.querySelector('#kpi-allocated .kpi-value').textContent = allocatedCount;
    document.querySelector('#kpi-maintenance .kpi-value').textContent = maintenanceCount;
    document.querySelector('#kpi-overdue .kpi-value').textContent = overdueCount;
}

// ============================================
// Assets Management
// ============================================

function loadAssetsPage() {
    loadAssetsTable();
}

function loadAssetsTable() {
    const tbody = document.getElementById('assets-tbody');
    
    if (appState.assets.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No assets found</td></tr>';
        return;
    }
    
    tbody.innerHTML = appState.assets.map(asset => `
        <tr>
            <td>${asset.id}</td>
            <td>${asset.name}</td>
            <td>${asset.category}</td>
            <td>${asset.serialNumber}</td>
            <td><span class="badge badge-${getStatusBadgeClass(asset.status)}">${asset.status}</span></td>
            <td>${asset.allocatedTo || '--'}</td>
            <td>
                <button class="btn btn-sm" onclick="viewAsset('${asset.id}')">View</button>
                ${appState.currentUser.role === 'Asset Manager' ? `
                    <button class="btn btn-sm" onclick="editAsset('${asset.id}')">Edit</button>
                ` : ''}
            </td>
        </tr>
    `).join('');
}

function getStatusBadgeClass(status) {
    const statusMap = {
        'Available': 'success',
        'Allocated': 'info',
        'Reserved': 'warning',
        'Under Maintenance': 'warning',
        'Lost': 'danger',
        'Retired': 'danger',
        'Disposed': 'danger'
    };
    return statusMap[status] || 'info';
}

function openAssetModal() {
    const modal = document.getElementById('asset-modal');
    const overlay = document.getElementById('modal-overlay');
    
    modal.classList.add('active');
    overlay.classList.add('active');
    
    // Load categories
    const categorySelect = document.getElementById('asset-category');
    categorySelect.innerHTML = '<option value="">Select Category</option>' + 
        appState.categories.map(cat => `
            <option value="${cat.id}">${cat.name}</option>
        `).join('');
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    document.getElementById('modal-overlay').classList.remove('active');
}

function handleAssetSubmit(event) {
    event.preventDefault();
    
    const newAsset = {
        id: 'AST-' + Date.now(),
        name: document.getElementById('asset-name').value,
        serialNumber: document.getElementById('asset-serial').value,
        category: document.getElementById('asset-category').options[document.getElementById('asset-category').selectedIndex].text,
        purchaseDate: document.getElementById('asset-purchase-date').value,
        cost: document.getElementById('asset-cost').value,
        status: 'Available',
        allocatedTo: null,
        createdDate: new Date().toISOString()
    };
    
    appState.assets.push(newAsset);
    closeModal();
    loadAssetsTable();
    
    showNotification('Asset registered successfully!', 'success');
}

function viewAsset(assetId) {
    const asset = appState.assets.find(a => a.id === assetId);
    if (asset) {
        alert(`Asset: ${asset.name}\nStatus: ${asset.status}\nSerial: ${asset.serialNumber}`);
    }
}

function editAsset(assetId) {
    // Implement asset editing
    alert('Edit functionality coming soon');
}

// ============================================
// Allocation Management
// ============================================

function loadAllocationPage() {
    loadEmployeeSelect();
    loadDepartmentSelect();
    loadAssetSelectForAllocation();
}

function loadAssetSelectForAllocation() {
    const select = document.getElementById('asset-select');
    select.innerHTML = '<option value="">-- Select Asset --</option>' + 
        appState.assets
            .filter(a => a.status === 'Available' || a.status === 'Allocated')
            .map(a => `<option value="${a.id}">${a.name} (${a.id})</option>`)
            .join('');
}

function loadEmployeeSelect() {
    const select = document.getElementById('employee-select');
    select.innerHTML = '<option value="">-- Select Employee --</option>' + 
        appState.employees.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
}

function loadDepartmentSelect() {
    const select = document.getElementById('department-select');
    select.innerHTML = '<option value="">-- Select Department --</option>' + 
        appState.departments.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
}

function handleAllocation(event) {
    event.preventDefault();
    
    const assetId = document.getElementById('asset-select').value;
    const employeeId = document.getElementById('employee-select').value;
    const departmentId = document.getElementById('department-select').value;
    
    if (!assetId || (!employeeId && !departmentId)) {
        alert('Please select an asset and either an employee or department');
        return;
    }
    
    const asset = appState.assets.find(a => a.id === assetId);
    const employee = appState.employees.find(e => e.id === employeeId);
    const department = appState.departments.find(d => d.id === departmentId);
    
    // Check for double allocation
    if (asset.status === 'Allocated') {
        if (!confirm(`This asset is already allocated to ${asset.allocatedTo}. Do you want to transfer it?`)) {
            return;
        }
    }
    
    // Create allocation record
    const allocation = {
        id: 'ALLOC-' + Date.now(),
        assetId: assetId,
        assetName: asset.name,
        allocatedTo: employee ? employee.name : department.name,
        allocatedType: employee ? 'Employee' : 'Department',
        allocatedDate: new Date().toISOString(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'Active',
        notes: document.getElementById('allocation-notes').value
    };
    
    appState.allocations.push(allocation);
    
    // Update asset status
    asset.status = 'Allocated';
    asset.allocatedTo = employee ? employee.name : department.name;
    
    document.getElementById('allocation-form').reset();
    showNotification('Asset allocated successfully!', 'success');
    loadAssetsTable();
}

// ============================================
// Resource Booking
// ============================================

function loadBookingPage() {
    loadResourceSelect();
    loadBookingsTable();
}

function loadResourceSelect() {
    const select = document.getElementById('resource-select');
    const resources = [
        { id: 'RES-001', name: 'Meeting Room A' },
        { id: 'RES-002', name: 'Meeting Room B' },
        { id: 'RES-003', name: 'Conference Room' },
        { id: 'RES-004', name: 'Projector 1' },
        { id: 'RES-005', name: 'Projector 2' }
    ];
    
    select.innerHTML = '<option value="">-- Select Resource --</option>' + 
        resources.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
}

function handleBooking(event) {
    event.preventDefault();
    
    const resourceId = document.getElementById('resource-select').value;
    const bookingDate = document.getElementById('booking-date').value;
    const startTime = document.getElementById('start-time').value;
    const endTime = document.getElementById('end-time').value;
    const purpose = document.getElementById('booking-purpose').value;
    
    // Check for overlap
    const hasOverlap = appState.bookings.some(b => 
        b.resourceId === resourceId &&
        b.date === bookingDate &&
        timeOverlaps(b.startTime, b.endTime, startTime, endTime)
    );
    
    if (hasOverlap) {
        document.getElementById('overlap-warning').style.display = 'block';
        return;
    }
    
    document.getElementById('overlap-warning').style.display = 'none';
    
    const booking = {
        id: 'BOOK-' + Date.now(),
        resourceId: resourceId,
        resourceName: document.getElementById('resource-select').options[
            document.getElementById('resource-select').selectedIndex
        ].text,
        date: bookingDate,
        startTime: startTime,
        endTime: endTime,
        purpose: purpose,
        bookedBy: appState.currentUser.name,
        status: 'Confirmed'
    };
    
    appState.bookings.push(booking);
    document.getElementById('booking-form').reset();
    document.getElementById('overlap-warning').style.display = 'none';
    
    showNotification('Resource booked successfully!', 'success');
    loadBookingsTable();
}

function timeOverlaps(start1, end1, start2, end2) {
    return start1 < end2 && end1 > start2;
}

function loadBookingsTable() {
    const tbody = document.getElementById('bookings-tbody');
    
    if (appState.bookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No bookings found</td></tr>';
        return;
    }
    
    tbody.innerHTML = appState.bookings.map(booking => `
        <tr>
            <td>${booking.resourceName}</td>
            <td>${booking.date}</td>
            <td>${booking.startTime} - ${booking.endTime}</td>
            <td><span class="badge badge-success">${booking.status}</span></td>
            <td>
                <button class="btn btn-sm" onclick="cancelBooking('${booking.id}')">Cancel</button>
            </td>
        </tr>
    `).join('');
}

function cancelBooking(bookingId) {
    if (confirm('Are you sure you want to cancel this booking?')) {
        appState.bookings = appState.bookings.filter(b => b.id !== bookingId);
        loadBookingsTable();
        showNotification('Booking cancelled', 'info');
    }
}

// ============================================
// Maintenance Management
// ============================================

function loadMaintenancePage() {
    loadMaintenanceTable();
}

function loadMaintenanceTable() {
    const tbody = document.getElementById('maintenance-tbody');
    
    const userRequests = appState.maintenanceRequests.filter(r => 
        r.raisedBy === appState.currentUser.name || 
        appState.currentUser.role === 'Asset Manager' ||
        appState.currentUser.role === 'Admin'
    );
    
    if (userRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No requests found</td></tr>';
        return;
    }
    
    tbody.innerHTML = userRequests.map(request => `
        <tr>
            <td>${request.id}</td>
            <td>${request.assetName}</td>
            <td>${request.issue}</td>
            <td>${request.raisedBy}</td>
            <td><span class="badge badge-${getStatusBadgeClass(request.status)}">${request.status}</span></td>
            <td>${new Date(request.raisedDate).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-sm" onclick="viewMaintenance('${request.id}')">View</button>
            </td>
        </tr>
    `).join('');
}

function openMaintenanceModal() {
    const modal = document.getElementById('maintenance-modal');
    const overlay = document.getElementById('modal-overlay');
    
    // Load assets
    const assetSelect = document.getElementById('maintenance-asset');
    assetSelect.innerHTML = '<option value="">Select Asset</option>' + 
        appState.assets.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
    
    modal.classList.add('active');
    overlay.classList.add('active');
}

function handleMaintenanceSubmit(event) {
    event.preventDefault();
    
    const assetId = document.getElementById('maintenance-asset').value;
    const issue = document.getElementById('issue-description').value;
    const priority = document.getElementById('priority-level').value;
    
    const asset = appState.assets.find(a => a.id === assetId);
    
    const request = {
        id: 'MAINT-' + Date.now(),
        assetId: assetId,
        assetName: asset.name,
        issue: issue,
        priority: priority,
        raisedBy: appState.currentUser.name,
        raisedDate: new Date().toISOString(),
        status: 'Pending Approval'
    };
    
    appState.maintenanceRequests.push(request);
    
    // Update asset status
    asset.status = 'Under Maintenance';
    
    closeModal();
    showNotification('Maintenance request submitted!', 'success');
    loadMaintenanceTable();
}

function viewMaintenance(requestId) {
    const request = appState.maintenanceRequests.find(r => r.id === requestId);
    if (request) {
        alert(`Request: ${request.id}\nAsset: ${request.assetName}\nIssue: ${request.issue}\nStatus: ${request.status}`);
    }
}

// ============================================
// Maintenance Approval
// ============================================

function loadMaintenanceApprovalPage() {
    const tbody = document.getElementById('approval-tbody');
    
    const pendingRequests = appState.maintenanceRequests.filter(r => r.status === 'Pending Approval');
    
    if (pendingRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No pending approvals</td></tr>';
        return;
    }
    
    tbody.innerHTML = pendingRequests.map(request => `
        <tr>
            <td>${request.id}</td>
            <td>${request.assetName}</td>
            <td>${request.issue}</td>
            <td>${request.raisedBy}</td>
            <td>
                <button class="btn btn-sm" onclick="approveRequest('${request.id}')">Approve</button>
                <button class="btn btn-sm" onclick="rejectRequest('${request.id}')">Reject</button>
            </td>
        </tr>
    `).join('');
}

function approveRequest(requestId) {
    const request = appState.maintenanceRequests.find(r => r.id === requestId);
    if (request) {
        request.status = 'Approved';
        showNotification('Request approved!', 'success');
        loadMaintenanceApprovalPage();
    }
}

function rejectRequest(requestId) {
    const request = appState.maintenanceRequests.find(r => r.id === requestId);
    if (request) {
        request.status = 'Rejected';
        showNotification('Request rejected!', 'info');
        loadMaintenanceApprovalPage();
    }
}

// ============================================
// Audit Management
// ============================================

function loadAuditPage() {
    const tbody = document.getElementById('audit-tbody');
    
    if (appState.auditCycles && appState.auditCycles.length > 0) {
        tbody.innerHTML = appState.auditCycles.map(cycle => `
            <tr>
                <td>${cycle.id}</td>
                <td>${cycle.startDate}</td>
                <td>${cycle.endDate}</td>
                <td>${cycle.assignedAuditor}</td>
                <td><span class="badge badge-${getStatusBadgeClass(cycle.status)}">${cycle.status}</span></td>
                <td>${cycle.discrepancies}</td>
                <td>
                    <button class="btn btn-sm" onclick="viewAudit('${cycle.id}')">View</button>
                </td>
            </tr>
        `).join('');
    } else {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No audit cycles</td></tr>';
    }
}

function startAuditCycle() {
    const cycle = {
        id: 'AUD-' + Date.now(),
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        assignedAuditor: appState.currentUser.name,
        status: 'In Progress',
        discrepancies: 0
    };
    
    if (!appState.auditCycles) {
        appState.auditCycles = [];
    }
    
    appState.auditCycles.push(cycle);
    showNotification('Audit cycle started!', 'success');
    loadAuditPage();
}

function viewAudit(cycleId) {
    alert('Audit details coming soon');
}

// ============================================
// Organization Setup
// ============================================

function loadDepartmentsPage() {
    const tbody = document.getElementById('departments-tbody');
    
    if (appState.departments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No departments found</td></tr>';
        return;
    }
    
    tbody.innerHTML = appState.departments.map(dept => `
        <tr>
            <td>${dept.name}</td>
            <td>${dept.head || '--'}</td>
            <td>${dept.employeeCount || 0}</td>
            <td>${appState.assets.filter(a => a.department === dept.id).length}</td>
            <td>
                <button class="btn btn-sm" onclick="editDepartment('${dept.id}')">Edit</button>
            </td>
        </tr>
    `).join('');
}

function openDeptModal() {
    alert('Add department functionality coming soon');
}

function editDepartment(deptId) {
    alert('Edit department functionality coming soon');
}

function loadEmployeesPage() {
    const tbody = document.getElementById('employees-tbody');
    
    if (appState.employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No employees found</td></tr>';
        return;
    }
    
    tbody.innerHTML = appState.employees.map(emp => `
        <tr>
            <td>${emp.name}</td>
            <td>${emp.email}</td>
            <td>${emp.department}</td>
            <td>${appState.allocations.filter(a => a.allocatedTo === emp.name).length}</td>
            <td><span class="badge badge-success">Active</span></td>
            <td>
                <button class="btn btn-sm" onclick="viewEmployee('${emp.id}')">View</button>
            </td>
        </tr>
    `).join('');
}

function openEmployeeModal() {
    alert('Add employee functionality coming soon');
}

function viewEmployee(empId) {
    const employee = appState.employees.find(e => e.id === empId);
    if (employee) {
        alert(`Employee: ${employee.name}\nEmail: ${employee.email}\nDept: ${employee.department}`);
    }
}

function loadCategoriesPage() {
    const tbody = document.getElementById('categories-tbody');
    
    if (appState.categories.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No categories found</td></tr>';
        return;
    }
    
    tbody.innerHTML = appState.categories.map(cat => `
        <tr>
            <td>${cat.name}</td>
            <td>${cat.description}</td>
            <td>${appState.assets.filter(a => a.category === cat.name).length}</td>
            <td>${appState.assets.filter(a => a.category === cat.name && a.status === 'Available').length}</td>
            <td>
                <button class="btn btn-sm" onclick="editCategory('${cat.id}')">Edit</button>
            </td>
        </tr>
    `).join('');
}

function openCategoryModal() {
    alert('Add category functionality coming soon');
}

function editCategory(catId) {
    alert('Edit category functionality coming soon');
}

// ============================================
// KPI Dashboard
// ============================================

function loadKPIDashboard() {
    // Calculate statistics
    const totalAssets = appState.assets.length;
    const availableAssets = appState.assets.filter(a => a.status === 'Available').length;
    const allocatedAssets = appState.assets.filter(a => a.status === 'Allocated').length;
    const maintenanceAssets = appState.assets.filter(a => a.status === 'Under Maintenance').length;
    
    // This is a placeholder - in production, use Chart.js or similar
    console.log('Total Assets:', totalAssets);
    console.log('Available:', availableAssets);
    console.log('Allocated:', allocatedAssets);
    console.log('Under Maintenance:', maintenanceAssets);
}

// ============================================
// Notifications
// ============================================

function loadNotificationsPage() {
    const notificationList = document.getElementById('notification-list');
    
    const notifications = [];
    
    // Overdue returns
    appState.allocations.forEach(alloc => {
        if (new Date(alloc.dueDate) < new Date() && alloc.status === 'Active') {
            notifications.push({
                icon: '⚠️',
                title: 'Overdue Asset Return',
                message: `${alloc.assetName} is overdue for return`,
                time: 'Recently',
                urgent: true
            });
        }
    });
    
    // Pending approvals
    const pendingMaint = appState.maintenanceRequests.filter(r => r.status === 'Pending Approval');
    pendingMaint.forEach(req => {
        notifications.push({
            icon: '✓',
            title: 'Maintenance Approval Pending',
            message: `${req.assetName} - ${req.issue}`,
            time: 'Awaiting review',
            urgent: false
        });
    });
    
    if (notifications.length === 0) {
        notificationList.innerHTML = '<p class="text-muted">No notifications</p>';
        return;
    }
    
    notificationList.innerHTML = notifications.map(notif => `
        <div class="notification-item ${notif.urgent ? 'urgent' : ''}">
            <span class="icon">${notif.icon}</span>
            <div class="content">
                <div class="title">${notif.title}</div>
                <div class="message">${notif.message}</div>
                <div class="time">${notif.time}</div>
            </div>
        </div>
    `).join('');
    
    // Update notification badge
    if (notifications.length > 0) {
        const badge = document.getElementById('notif-badge');
        badge.textContent = notifications.length;
        badge.style.display = 'inline-block';
    }
}

// ============================================
// Report Generation
// ============================================

function generateReport(reportType) {
    const output = document.getElementById('report-output');
    
    if (!reportType) {
        output.innerHTML = '';
        return;
    }
    
    let reportContent = '';
    
    switch(reportType) {
        case 'asset-status':
            reportContent = `
                <h3>Asset Status Report</h3>
                <table class="data-table">
                    <tr><th>Status</th><th>Count</th></tr>
                    <tr><td>Available</td><td>${appState.assets.filter(a => a.status === 'Available').length}</td></tr>
                    <tr><td>Allocated</td><td>${appState.assets.filter(a => a.status === 'Allocated').length}</td></tr>
                    <tr><td>Under Maintenance</td><td>${appState.assets.filter(a => a.status === 'Under Maintenance').length}</td></tr>
                    <tr><td>Reserved</td><td>${appState.assets.filter(a => a.status === 'Reserved').length}</td></tr>
                </table>
            `;
            break;
        case 'allocation':
            reportContent = `
                <h3>Allocation Report</h3>
                <p>Total Allocations: ${appState.allocations.length}</p>
                <p>Active Allocations: ${appState.allocations.filter(a => a.status === 'Active').length}</p>
                <p>Overdue Returns: ${appState.allocations.filter(a => new Date(a.dueDate) < new Date()).length}</p>
            `;
            break;
        default:
            reportContent = '<p>Report generation coming soon</p>';
    }
    
    output.innerHTML = reportContent;
}

// ============================================
// Mock Data
// ============================================

function loadMockData() {
    // Sample categories
    appState.categories = [
        { id: 'CAT-001', name: 'Laptops', description: 'Portable computers' },
        { id: 'CAT-002', name: 'Desktops', description: 'Desktop computers' },
        { id: 'CAT-003', name: 'Printers', description: 'Printing devices' },
        { id: 'CAT-004', name: 'Monitors', description: 'Display screens' },
        { id: 'CAT-005', name: 'Furniture', description: 'Office furniture' }
    ];
    
    // Sample departments
    appState.departments = [
        { id: 'DEPT-001', name: 'Information Technology', head: 'John Smith', employeeCount: 15 },
        { id: 'DEPT-002', name: 'Finance', head: 'Sarah Johnson', employeeCount: 10 },
        { id: 'DEPT-003', name: 'Human Resources', head: 'Mike Brown', employeeCount: 8 },
        { id: 'DEPT-004', name: 'Operations', head: 'Lisa Wilson', employeeCount: 20 }
    ];
    
    // Sample employees
    appState.employees = [
        { id: 'EMP-001', name: 'John Smith', email: 'john@company.com', department: 'IT' },
        { id: 'EMP-002', name: 'Sarah Johnson', email: 'sarah@company.com', department: 'Finance' },
        { id: 'EMP-003', name: 'Mike Brown', email: 'mike@company.com', department: 'HR' },
        { id: 'EMP-004', name: 'Lisa Wilson', email: 'lisa@company.com', department: 'Operations' }
    ];
    
    // Sample assets
    appState.assets = [
        { id: 'AST-001', name: 'Dell Laptop', category: 'Laptops', serialNumber: 'DL123456', status: 'Available', allocatedTo: null, department: 'DEPT-001' },
        { id: 'AST-002', name: 'HP Desktop', category: 'Desktops', serialNumber: 'HP789012', status: 'Allocated', allocatedTo: 'John Smith', department: 'DEPT-001' },
        { id: 'AST-003', name: 'Canon Printer', category: 'Printers', serialNumber: 'CAN345678', status: 'Available', allocatedTo: null, department: 'DEPT-002' },
        { id: 'AST-004', name: 'LG Monitor', category: 'Monitors', serialNumber: 'LG901234', status: 'Allocated', allocatedTo: 'Sarah Johnson', department: 'DEPT-002' }
    ];
}

// ============================================
// Utility Functions
// ============================================

function showNotification(message, type = 'info') {
    // You can replace this with a toast notification library
    console.log(`[${type.toUpperCase()}] ${message}`);
    // Simple alert for demo
    if (type === 'success' || type === 'error') {
        // In production, use a toast library
    }
}

// Close modals when clicking overlay
document.addEventListener('click', function(event) {
    if (event.target.id === 'modal-overlay') {
        closeModal();
    }
});

// Keyboard shortcut to close modals (Escape key)
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
});
