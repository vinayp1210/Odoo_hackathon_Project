from flask import Flask, render_template, request, redirect, session, Response
from werkzeug.security import generate_password_hash, check_password_hash
from database import get_db
import csv, io

app = Flask(__name__)
app.secret_key = 'assetflow-hackathon'

# ---------- Helpers ----------
def logged_in():
    return 'uid' in session

def can_manage_assets():
    return session.get('role') in ('Admin', 'Asset Manager')

def admin_only():
    return session.get('role') == 'Admin'

def can_approve():
    return session.get('role') in ('Admin', 'Asset Manager')

# ---------- Auth ----------
@app.route('/')
def portal_select():
    return render_template('portal_select.html')

@app.route('/signup', methods=['GET','POST'])
def signup():
    if request.method == 'POST':
        conn = get_db()
        existing = conn.execute('SELECT id FROM employees WHERE email=?', (request.form['email'],)).fetchone()
        if existing:
            conn.close()
            return render_template('signup.html', error='Email already registered')
        conn.execute(
            "INSERT INTO employees (name,email,password_hash,department_id,role) VALUES (?,?,?,1,'Employee')",
            (request.form['name'], request.form['email'], generate_password_hash(request.form['password'])))
        conn.commit(); conn.close()
        return redirect('/login')
    return render_template('signup.html')

@app.route('/login', methods=['GET','POST'])
def login():
    portal = request.args.get('portal', '')
    if request.method == 'POST':
        conn = get_db()
        user = conn.execute('SELECT * FROM employees WHERE email=?', (request.form['email'],)).fetchone()
        conn.close()
        if user and check_password_hash(user['password_hash'], request.form['password']):
            if portal and portal != user['role']:
                return render_template('login.html', portal=portal,
                    error=f"This account is not registered as {portal}")
            session['uid'] = user['id']; session['role'] = user['role']; session['name'] = user['name']
            return redirect('/dashboard')
        return render_template('login.html', portal=portal, error='Invalid credentials')
    return render_template('login.html', portal=portal)

@app.route('/logout')
def logout():
    session.clear()
    return redirect('/login')

# ---------- Dashboard ----------
@app.route('/dashboard')
def dashboard():
    if not logged_in(): return redirect('/login')
    conn = get_db(); role = session['role']
    if role in ('Admin', 'Asset Manager'):
        available = conn.execute("SELECT COUNT(*) c FROM assets WHERE status='Available'").fetchone()['c']
        allocated = conn.execute("SELECT COUNT(*) c FROM assets WHERE status='Allocated'").fetchone()['c']
        overdue = conn.execute("SELECT COUNT(*) c FROM allocations WHERE status='Active' AND expected_return < date('now')").fetchone()['c']
    elif role == 'Department Head':
        dept_id = conn.execute("SELECT department_id FROM employees WHERE id=?", (session['uid'],)).fetchone()['department_id']
        available = conn.execute("SELECT COUNT(*) c FROM allocations WHERE department_id=? AND status='Active'", (dept_id,)).fetchone()['c']
        allocated = available
        overdue = conn.execute("SELECT COUNT(*) c FROM allocations WHERE department_id=? AND status='Active' AND expected_return < date('now')", (dept_id,)).fetchone()['c']
    else:
        available = 0
        allocated = conn.execute("SELECT COUNT(*) c FROM allocations WHERE employee_id=? AND status='Active'", (session['uid'],)).fetchone()['c']
        overdue = conn.execute("SELECT COUNT(*) c FROM allocations WHERE employee_id=? AND status='Active' AND expected_return < date('now')", (session['uid'],)).fetchone()['c']
    conn.close()
    return render_template('dashboard.html', role=role, name=session['name'],
        available=available, allocated=allocated, overdue=overdue)

# ---------- Org Setup ----------
@app.route('/org-setup')
def org_setup():
    if not logged_in(): return redirect('/login')
    if not admin_only(): return "Access denied: Admin only", 403
    conn = get_db()
    departments = conn.execute("SELECT * FROM departments").fetchall()
    categories = conn.execute("SELECT * FROM categories").fetchall()
    employees = conn.execute("SELECT e.*, d.name as dept_name FROM employees e LEFT JOIN departments d ON e.department_id=d.id").fetchall()
    conn.close()
    return render_template('org_setup.html', tab=request.args.get('tab','departments'),
        departments=departments, categories=categories, employees=employees)

@app.route('/org-setup/department/add', methods=['POST'])
def add_department():
    if not admin_only(): return "Access denied", 403
    conn = get_db()
    conn.execute("INSERT INTO departments (name, head_id, parent_id, status) VALUES (?,?,?,?)",
        (request.form['name'], request.form.get('head_id') or None,
         request.form.get('parent_id') or None, request.form.get('status','Active')))
    conn.commit(); conn.close()
    return redirect('/org-setup?tab=departments')

@app.route('/org-setup/category/add', methods=['POST'])
def add_category():
    if not admin_only(): return "Access denied", 403
    conn = get_db()
    conn.execute("INSERT INTO categories (name) VALUES (?)", (request.form['name'],))
    conn.commit(); conn.close()
    return redirect('/org-setup?tab=categories')

@app.route('/org-setup/employee/promote', methods=['POST'])
def promote_employee():
    if not admin_only(): return "Access denied", 403
    conn = get_db()
    conn.execute("UPDATE employees SET role=? WHERE id=?", (request.form['role'], request.form['employee_id']))
    conn.commit(); conn.close()
    return redirect('/org-setup?tab=employees')

# ---------- Assets ----------
@app.route('/assets')
def assets_list():
    if not logged_in(): return redirect('/login')
    conn = get_db()
    q = request.args.get('q',''); category = request.args.get('category',''); status = request.args.get('status','')
    sql = "SELECT a.*, c.name as cat_name FROM assets a LEFT JOIN categories c ON a.category_id=c.id WHERE 1=1"
    params = []
    if q:
        sql += " AND (a.tag LIKE ? OR a.serial_number LIKE ? OR a.name LIKE ?)"; params += [f'%{q}%']*3
    if category:
        sql += " AND a.category_id=?"; params.append(category)
    if status:
        sql += " AND a.status=?"; params.append(status)
    assets = conn.execute(sql, params).fetchall()
    categories = conn.execute("SELECT * FROM categories").fetchall()
    conn.close()
    return render_template('assets.html', assets=assets, categories=categories, can_manage=can_manage_assets(), q=q)

@app.route('/assets/register', methods=['GET','POST'])
def register_asset():
    if not can_manage_assets(): return "Access denied", 403
    conn = get_db()
    if request.method == 'POST':
        last = conn.execute("SELECT id FROM assets ORDER BY id DESC LIMIT 1").fetchone()
        tag = f"AF-{(last['id']+1 if last else 1):04d}"
        conn.execute("""INSERT INTO assets (tag,name,category_id,serial_number,acquisition_date,
            acquisition_cost,condition,location,bookable,status) VALUES (?,?,?,?,?,?,?,?,?, 'Available')""",
            (tag, request.form['name'], request.form['category_id'], request.form['serial_number'],
             request.form['acquisition_date'], request.form.get('acquisition_cost',0),
             request.form.get('condition','Good'), request.form['location'],
             1 if request.form.get('bookable') else 0))
        conn.commit(); conn.close()
        return redirect('/assets')
    categories = conn.execute("SELECT * FROM categories").fetchall()
    conn.close()
    return render_template('asset_form.html', categories=categories)

# ---------- Allocation & Transfer ----------
@app.route('/allocation')
def allocation_view():
    if not logged_in(): return redirect('/login')
    conn = get_db()
    asset_id = request.args.get('asset_id')
    assets = conn.execute("SELECT * FROM assets").fetchall()
    current = None; history = []
    if asset_id:
        current = conn.execute("""SELECT al.*, e.name as emp_name, e.id as emp_id, d.name as dept_name
            FROM allocations al LEFT JOIN employees e ON al.employee_id=e.id
            LEFT JOIN departments d ON al.department_id=d.id
            WHERE al.asset_id=? AND al.status='Active'""", (asset_id,)).fetchone()
        history = conn.execute("""SELECT al.*, e.name as emp_name FROM allocations al
            LEFT JOIN employees e ON al.employee_id=e.id WHERE al.asset_id=? ORDER BY al.id DESC""", (asset_id,)).fetchall()
    employees = conn.execute("SELECT * FROM employees").fetchall()
    conn.close()
    return render_template('allocation.html', assets=assets, asset_id=asset_id, current=current,
        history=history, employees=employees, can_manage=can_manage_assets())

@app.route('/allocation/allocate', methods=['POST'])
def allocate_asset():
    if not can_manage_assets(): return "Access denied", 403
    conn = get_db()
    asset_id = request.form['asset_id']
    existing = conn.execute("SELECT * FROM allocations WHERE asset_id=? AND status='Active'", (asset_id,)).fetchone()
    if existing:
        conn.close(); return redirect(f'/allocation?asset_id={asset_id}')
    conn.execute("""INSERT INTO allocations (asset_id,employee_id,department_id,allocated_date,
        expected_return,status) VALUES (?,?,?,date('now'),?,'Active')""",
        (asset_id, request.form['employee_id'], request.form.get('department_id'), request.form.get('expected_return')))
    conn.execute("UPDATE assets SET status='Allocated' WHERE id=?", (asset_id,))
    conn.commit(); conn.close()
    return redirect(f'/allocation?asset_id={asset_id}')

@app.route('/allocation/transfer', methods=['POST'])
def request_transfer():
    conn = get_db()
    conn.execute("""INSERT INTO transfer_requests (asset_id,from_employee_id,to_employee_id,reason,status)
        VALUES (?,?,?,?,'Requested')""",
        (request.form['asset_id'], request.form['from_employee_id'], request.form['to_employee_id'], request.form.get('reason','')))
    conn.commit(); conn.close()
    return redirect(f"/allocation?asset_id={request.form['asset_id']}")

@app.route('/allocation/return', methods=['POST'])
def return_asset():
    if not can_manage_assets(): return "Access denied", 403
    conn = get_db()
    asset_id = request.form['asset_id']
    conn.execute("""UPDATE allocations SET status='Returned', actual_return=date('now'),
        return_notes=? WHERE asset_id=? AND status='Active'""", (request.form.get('return_notes',''), asset_id))
    conn.execute("UPDATE assets SET status='Available' WHERE id=?", (asset_id,))
    conn.commit(); conn.close()
    return redirect(f'/allocation?asset_id={asset_id}')

# ---------- Resource Booking ----------
@app.route('/booking')
def booking_view():
    if not logged_in(): return redirect('/login')
    conn = get_db()
    resources = conn.execute("SELECT * FROM assets WHERE bookable=1").fetchall()
    resource_id = request.args.get('resource_id')
    bookings = []
    if resource_id:
        bookings = conn.execute("""SELECT b.*, e.name as emp_name FROM bookings b
            JOIN employees e ON b.employee_id=e.id WHERE b.asset_id=? AND b.status!='Cancelled'
            ORDER BY b.booking_date, b.start_time""", (resource_id,)).fetchall()
    conn.close()
    return render_template('booking.html', resources=resources, resource_id=resource_id, bookings=bookings)

@app.route('/booking/create', methods=['POST'])
def create_booking():
    conn = get_db()
    asset_id = request.form['asset_id']; date = request.form['booking_date']
    start = request.form['start_time']; end = request.form['end_time']
    overlap = conn.execute("""SELECT * FROM bookings WHERE asset_id=? AND booking_date=?
        AND status!='Cancelled' AND start_time < ? AND end_time > ?""", (asset_id, date, end, start)).fetchone()
    if overlap:
        conn.close(); return redirect(f'/booking?resource_id={asset_id}&error=conflict')
    conn.execute("""INSERT INTO bookings (asset_id,employee_id,booking_date,start_time,end_time,status)
        VALUES (?,?,?,?,?,'Upcoming')""", (asset_id, session['uid'], date, start, end))
    conn.commit(); conn.close()
    return redirect(f'/booking?resource_id={asset_id}')

@app.route('/booking/cancel/<int:booking_id>', methods=['POST'])
def cancel_booking(booking_id):
    conn = get_db()
    conn.execute("UPDATE bookings SET status='Cancelled' WHERE id=?", (booking_id,))
    conn.commit(); conn.close()
    return redirect(request.referrer or '/booking')

# ---------- Maintenance ----------
@app.route('/maintenance')
def maintenance_view():
    if not logged_in(): return redirect('/login')
    conn = get_db()
    requests_ = conn.execute("""SELECT m.*, a.tag, a.name FROM maintenance_requests m
        JOIN assets a ON m.asset_id=a.id ORDER BY m.id DESC""").fetchall()
    assets = conn.execute("SELECT * FROM assets WHERE status IN ('Available','Allocated')").fetchall()
    conn.close()
    columns = ['Pending','Approved','Technician Assigned','In Progress','Resolved']
    grouped = {c: [r for r in requests_ if r['status']==c] for c in columns}
    return render_template('maintenance.html', grouped=grouped, columns=columns, assets=assets, can_approve=can_approve())

@app.route('/maintenance/raise', methods=['POST'])
def raise_maintenance():
    conn = get_db()
    conn.execute("""INSERT INTO maintenance_requests (asset_id,issue,priority,status)
        VALUES (?,?,?,'Pending')""", (request.form['asset_id'], request.form['issue'], request.form.get('priority','Medium')))
    conn.commit(); conn.close()
    return redirect('/maintenance')

@app.route('/maintenance/advance/<int:req_id>', methods=['POST'])
def advance_maintenance(req_id):
    if not can_approve(): return "Access denied", 403
    conn = get_db()
    req = conn.execute("SELECT * FROM maintenance_requests WHERE id=?", (req_id,)).fetchone()
    flow = ['Pending','Approved','Technician Assigned','In Progress','Resolved']
    next_status = flow[flow.index(req['status'])+1] if req['status'] in flow[:-1] else req['status']
    conn.execute("UPDATE maintenance_requests SET status=? WHERE id=?", (next_status, req_id))
    if next_status == 'Approved':
        conn.execute("UPDATE assets SET status='Under Maintenance' WHERE id=?", (req['asset_id'],))
    if next_status == 'Resolved':
        conn.execute("UPDATE assets SET status='Available' WHERE id=?", (req['asset_id'],))
    conn.commit(); conn.close()
    return redirect('/maintenance')

# ---------- Reports ----------
@app.route('/reports')
def reports():
    if not logged_in(): return redirect('/login')
    conn = get_db()
    dept_summary = conn.execute("""SELECT d.name as dept, COUNT(al.id) as total FROM departments d
        LEFT JOIN allocations al ON al.department_id = d.id AND al.status='Active' GROUP BY d.id""").fetchall()
    cat_util = conn.execute("""SELECT c.name as category, COUNT(a.id) as count FROM categories c
        LEFT JOIN assets a ON a.category_id=c.id GROUP BY c.id""").fetchall()
    idle = conn.execute("SELECT tag, name, location FROM assets WHERE status='Available' LIMIT 5").fetchall()
    conn.close()
    return render_template('reports.html', dept_summary=dept_summary, cat_util=cat_util, idle=idle)

@app.route('/reports/export')
def export_reports():
    conn = get_db()
    rows = conn.execute("""SELECT a.tag, a.name, a.status, a.location, c.name as category
        FROM assets a LEFT JOIN categories c ON a.category_id=c.id""").fetchall()
    conn.close()
    output = io.StringIO(); writer = csv.writer(output)
    writer.writerow(['Tag','Name','Status','Location','Category'])
    for r in rows: writer.writerow([r['tag'], r['name'], r['status'], r['location'], r['category']])
    return Response(output.getvalue(), mimetype='text/csv', headers={'Content-Disposition':'attachment;filename=asset_report.csv'})

if __name__ == '__main__':
    app.run(debug=True)