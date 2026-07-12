# AssetFlow - Quick Start Guide

## 🚀 Getting Started (5 Minutes)

### Step 1: Open the Application
1. Locate your project folder: `C:\Users\Priya Dave\OneDrive\Desktop\AssetFlow\Odoo_hackathon_Project`
2. Open `login.html` in your web browser (Chrome, Firefox, Safari, or Edge)

### Step 2: Select Your Role
You'll see 6 role cards. Click any one:
- **Admin** - Full access to everything
- **Asset Manager** - Manage assets and approvals
- **Department Head** - Department-level management
- **Employee** - View your assets and request
- **Auditor** - Run audits and reports
- **Maintenance** - Handle maintenance tasks

### Step 3: Login with Test Credentials

Use any of these email/password combinations:

```
Admin Portal:
  📧 admin123@gmail.com
  🔑 admin @123

Asset Manager:
  📧 manager@assetflow.com
  🔑 manager123

Department Head:
  📧 head@assetflow.com
  🔑 head123

Employee:
  📧 employee@assetflow.com
  🔑 emp123

Auditor:
  📧 auditor@assetflow.com
  🔑 auditor123

Maintenance:
  📧 maintenance@assetflow.com
  🔑 maint123
```

> 💡 **Tip**: Check "Remember me" to stay logged in

---

## 📊 Dashboard Overview

After login, you'll see a personalized dashboard with:

### KPI Cards (Top)
- **Available Assets**: Assets ready to allocate
- **Allocated Assets**: Assets in use
- **Under Maintenance**: Assets being repaired
- **Overdue Returns**: Assets past return date (urgent)

### Quick Actions (Middle)
- 📦 Register Asset (Admin/Manager only)
- 📅 Book Resource (All users)
- 🔧 Raise Request (All users)
- ✅ Approve Requests (Managers/Heads only)

### Recent Activity (Bottom)
- Timeline of recent asset movements
- Allocations and transfers
- Maintenance updates

---

## 🎯 Common Tasks

### As an Admin or Asset Manager:

#### Register a New Asset
1. Click **"+ Add Asset"** or **"+ Register Asset"**
2. Fill in:
   - Asset Name (e.g., "Dell Laptop")
   - Serial Number (unique identifier)
   - Category (Laptop, Desktop, etc.)
   - Purchase Date
   - Cost
3. Click **"Add Asset"**

#### Allocate an Asset to an Employee
1. Go to **Allocation & Transfer** (sidebar)
2. Select the asset
3. Choose Employee OR Department
4. Add notes (optional)
5. Click **"Allocate Asset"**
6. Asset status changes to "Allocated"

#### Approve Maintenance Request
1. Go to **Maintenance → Approvals**
2. See pending requests from employees
3. Review issue description
4. Click **"Approve"** or **"Reject"**

---

### As a Department Head:

#### Approve Department Allocations
1. Go to **Maintenance → Approvals**
2. Review team allocation requests
3. Click **"Approve"** to allow asset transfer to department
4. Click **"Reject"** to deny

#### Book a Shared Resource
1. Go to **Resource Booking**
2. Select resource (Meeting Room, Projector, etc.)
3. Choose date and time
4. System checks for conflicts automatically
5. Click **"Book Resource"**
6. Get instant confirmation

---

### As an Employee:

#### View My Assigned Assets
1. Go to **Assets**
2. See all assets allocated to you
3. Click **"View"** for details

#### Raise a Maintenance Request
1. Go to **Maintenance → Raise Request**
2. Select the problem asset
3. Describe the issue
4. Set priority (Low/Medium/High/Critical)
5. Click **"Submit Request"**
6. Manager will review and approve

#### Return an Asset
1. Go to **Allocation & Transfer**
2. Your allocation shows due date
3. Contact your manager for return process

---

### As an Auditor:

#### Start an Audit Cycle
1. Go to **Audit & Compliance**
2. Click **"+ Start Audit Cycle"**
3. System auto-generates:
   - Unique audit ID
   - Start and end dates
   - Assigned to you
4. Status shows "In Progress"

#### Generate Discrepancy Reports
1. Go to **Reports**
2. Select "Asset Status Report"
3. System compares:
   - Physical inventory vs. records
   - Location mismatches
   - Damaged/missing assets
4. Download report

---

### As Maintenance Staff:

#### View Work Orders
1. Go to **Maintenance**
2. See all pending requests
3. Click **"View"** for asset details
4. Access asset history and manual

#### Update Request Status
1. Select a request
2. Update status as work progresses
3. Mark **"Completed"** when done
4. System updates asset status back to "Available"

---

## 🔄 Asset Lifecycle Example

```
Scenario: New Laptop Arrives

1. Asset Manager registers it
   Status: Available ✓

2. Employee requests it
   Manager allocates to John Doe
   Status: Allocated ✓

3. John Doe reports keyboard issue
   Status: Under Maintenance ✓

4. Maintenance fixes it
   Status: Available (ready for reallocation) ✓

5. John returns it
   Status: Available ✓

6. Auditor finds in discrepancy report
   Status: Retired (end of life)
```

---

## 📋 Navigation Guide

### Sidebar Menu

```
📊 Dashboard
   └─ Overview & KPIs

🏢 Organization (Admin/Manager)
   ├─ Departments
   ├─ Employee Directory
   └─ Asset Categories

📦 Asset Management
   ├─ Assets (inventory)
   └─ Allocation & Transfer

📅 Resources
   └─ Resource Booking

🔧 Maintenance
   ├─ Maintenance Requests
   └─ Approvals

🔍 Audit & Compliance (Admin/Auditor)
   ├─ Audit Cycles
   └─ Discrepancy Reports

📈 Reports & Analytics
   ├─ Reports
   ├─ KPI Dashboard
   └─ Notifications
```

---

## ⚠️ Important Rules

### Allocation
- ✅ One asset can be allocated to ONE employee/department at a time
- ✅ System prevents double-allocation
- ✅ Transfer requires manager approval
- ✅ Allocation tracked with due date

### Booking
- ✅ No time slot overlaps allowed
- ✅ System warns of conflicts in real-time
- ✅ You can cancel bookings anytime
- ✅ History preserved for audit trail

### Maintenance
- ✅ Must be approved before work starts
- ✅ SLA targets based on priority
- ✅ Asset status locked until completion
- ✅ All changes logged

### Asset Status Flow
```
Available ←→ Allocated ←→ Under Maintenance
    ↓
 Reserved
    ↓
 Lost/Retired/Disposed
```

---

## 🎨 UI Features

### Color Coding
- 🟢 **Green**: Available/Success/Approved
- 🔵 **Blue**: Allocated/Info
- 🟡 **Yellow**: Pending/Warning/Under Maintenance
- 🔴 **Red**: Overdue/Urgent/Rejected

### Status Badges
Click any status badge to see details and history

### Responsive Design
- **Desktop**: Full sidebar + content
- **Tablet**: Optimized layout
- **Mobile**: Collapsible navigation

---

## 💾 Data Persistence

### Current Implementation (Demo)
- Data stored in browser memory
- Refreshing page = data resets
- Sessions stored in localStorage (if "Remember me" checked)

### After Backend Integration
- Persistent database storage
- Real-time synchronization
- Audit trail of all changes

---

## 🔐 Security & Best Practices

### Login Security
- ✅ Use strong passwords (6+ characters min)
- ✅ Check "Remember me" only on personal devices
- ✅ Always logout on shared computers
- ✅ Don't share credentials with colleagues

### Data Protection
- ✅ All forms validated before submission
- ✅ Invalid requests rejected
- ✅ Role-based access enforced
- ✅ Sensitive actions require confirmation

---

## 🐛 Troubleshooting

### Problem: Page won't load
**Solution**: 
- Ensure all files (HTML, CSS, JS) are in the same folder
- Clear browser cache: Ctrl+Shift+Delete
- Try a different browser

### Problem: Login not working
**Solution**:
- Double-check email and password spelling
- Try: employee@assetflow.com / emp123
- Check browser console (F12) for errors

### Problem: Bookings not showing
**Solution**:
- Refresh the page (F5)
- Make sure date is set correctly
- Check time format (24-hour)

### Problem: Asset not appearing in dropdown
**Solution**:
- Asset must have status "Available"
- Register more assets using "Add Asset" button
- Check asset category is selected

---

## 📞 Support Features

### Help Within App
- Hover over labels for tooltips
- Click "View" to see detailed information
- Status badges show current state
- Timeline shows asset history

### Console Logs
- Open Developer Tools: **F12**
- Click "Console" tab
- Test credentials printed on login page
- Errors logged with details

---

## 🎓 Learning Path

### Beginner (Employee)
1. Login as employee
2. View your dashboard
3. See assigned assets
4. Browse asset details
5. Request a maintenance issue

### Intermediate (Department Head)
1. Login as department head
2. Approve employee allocations
3. Book a resource
4. Check booking conflicts
5. View department reports

### Advanced (Manager)
1. Login as asset manager
2. Register new assets
3. Manage allocations
4. Approve maintenance requests
5. Generate custom reports

### Expert (Admin/Auditor)
1. Explore all features
2. Run audit cycles
3. Generate discrepancy reports
4. Access system configuration
5. Review audit logs

---

## 📊 Sample Data

The system comes with sample data:

### Assets
- Dell Laptop (Available)
- HP Desktop (Allocated to John)
- Canon Printer (Available)
- LG Monitor (Allocated to Sarah)

### Departments
- Information Technology (15 employees)
- Finance (10 employees)
- Human Resources (8 employees)
- Operations (20 employees)

### Categories
- Laptops
- Desktops
- Printers
- Monitors
- Furniture

### Resources
- Meeting Room A (10 capacity)
- Meeting Room B (8 capacity)
- Conference Room (20 capacity)
- Projector 1 & 2
- Video Conference Setup

---

## ✅ Verification Checklist

After setup, verify these work:

- [ ] Can login with test credentials
- [ ] Dashboard loads with KPI cards
- [ ] Sidebar shows role-appropriate menu
- [ ] Can view sample assets
- [ ] Can book a resource
- [ ] Can raise maintenance request
- [ ] Can view notifications
- [ ] Responsive on mobile
- [ ] Logout works
- [ ] "Remember me" persists login

---

## 🔗 Next Steps

1. **Explore the UI**
   - Try each role's features
   - Test asset lifecycle
   - Book resources
   - Raise maintenance requests

2. **Connect to Backend**
   - Update API endpoints in `config.js`
   - Replace mock data with API calls
   - Implement real authentication

3. **Deploy**
   - Test on different browsers
   - Optimize performance
   - Set up HTTPS
   - Deploy to web server

4. **Customize**
   - Update company logo
   - Change color scheme (CSS variables)
   - Add custom fields
   - Modify workflow rules

---

## 📚 File Reference

| File | Purpose |
|------|---------|
| `login.html` | Authentication & role selection |
| `index.html` | Main application dashboard |
| `styles.css` | All styling & themes |
| `auth.js` | Login/logout functionality |
| `app.js` | Business logic & features |
| `config.js` | Configuration & constants |
| `README.md` | Full documentation |

---

## 💬 Tips & Tricks

### Keyboard Shortcuts
- **F12** - Open Developer Tools
- **Escape** - Close any modal dialog
- **Tab** - Navigate between form fields
- **Enter** - Submit forms

### Time-Saving Tips
- Check "Remember me" on personal device
- Use search bar to find assets quickly
- Sort tables by clicking column headers
- Export reports to PDF (coming soon)

### Pro Tips
- Regular audits catch discrepancies early
- Set realistic SLA for maintenance
- Over-allocate resources strategically
- Review KPI dashboard weekly

---

**Version 1.0** | Last Updated: 2026-07-12 | AssetFlow Frontend
