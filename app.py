from flask import Flask, render_template, request, redirect, session, Response
from werkzeug.security import generate_password_hash, check_password_hash
import mysql.connector
import csv, io
from config import DB_CONFIG, SECRET_KEY
from sqlalchemy import create_engine
import urllib.parse

app = Flask(__name__)
app.secret_key = SECRET_KEY

# ---------- DB Helpers ----------
def get_db():
    return mysql.connector.connect(**DB_CONFIG)


# ---------- Optional SQLAlchemy engine (usable elsewhere in the app) ----------
def _build_database_url(cfg):
    user = cfg.get('user')
    password = urllib.parse.quote_plus(cfg.get('password') or '')
    host = cfg.get('host')
    port = cfg.get('port', 3306)
    dbname = cfg.get('database')
    return f"mysql+pymysql://{user}:{password}@{host}:{port}/{dbname}"

# Create a SQLAlchemy engine using the same DB settings (requires pymysql)
try:
    DATABASE_URL = _build_database_url(DB_CONFIG)
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
except Exception:
    engine = None

def get_sqlalchemy_engine():
    return engine

def query(sql, params=(), fetch=None, commit=False):
    conn = get_db(); cur = conn.cursor(dictionary=True)
    cur.execute(sql, params)
    result = None
    if fetch == 'one': result = cur.fetchone()
    elif fetch == 'all': result = cur.fetchall()
    if commit: conn.commit()
    cur.close(); conn.close()
    return result

# ---------- Schema + Seed (run once at startup) ----------
def init_db():
    conn = mysql.connector.connect(
        host=DB_CONFIG.get('host', 'localhost'),
        port=DB_CONFIG.get('port', 3306),
        user=DB_CONFIG.get('user', 'root'),
        password=DB_CONFIG.get('password', 'yourpassword'),
        connection_timeout=10
    )
    cur = conn.cursor()
    cur.execute("CREATE DATABASE IF NOT EXISTS assetflow")
    conn.commit(); cur.close(); conn.close()

    conn = get_db(); cur = conn.cursor()
    cur.execute("""CREATE TABLE IF NOT EXISTS departments (
        id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
        head_id INT, parent_id INT, status VARCHAR(20) DEFAULT 'Active')""")
    cur.execute("""CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL)""")
    cur.execute("""CREATE TABLE IF NOT EXISTS employees (
        id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100), email VARCHAR(150) UNIQUE,
        password_hash VARCHAR(255), department_id INT, role VARCHAR(30) DEFAULT 'Employee',
        status VARCHAR(20) DEFAULT 'Active')""")
    cur.execute("""CREATE TABLE IF NOT EXISTS assets (
        id INT AUTO_INCREMENT PRIMARY KEY, tag VARCHAR(20) UNIQUE, name VARCHAR(150),
        category_id INT, serial_number VARCHAR(100), acquisition_date DATE,
        acquisition_cost DECIMAL(10,2), `condition` VARCHAR(50), location VARCHAR(150),
        bookable TINYINT DEFAULT 0, status VARCHAR(30) DEFAULT 'Available')""")
    cur.execute("""CREATE TABLE IF NOT EXISTS allocations (
        id INT AUTO_INCREMENT PRIMARY KEY, asset_id INT, employee_id INT, department_id INT,
        allocated_date DATE, expected_return DATE, actual_return DATE,
        return_notes TEXT, status VARCHAR(20) DEFAULT 'Active')""")
    cur.execute("""CREATE TABLE IF NOT EXISTS transfer_requests (
        id INT AUTO_INCREMENT PRIMARY KEY, asset_id INT, from_employee_id INT, to_employee_id INT,
        reason TEXT, status VARCHAR(20) DEFAULT 'Requested')""")
    cur.execute("""CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY, asset_id INT, employee_id INT, booking_date DATE,
        start_time TIME, end_time TIME, status VARCHAR(20) DEFAULT 'Upcoming')""")
    cur.execute("""CREATE TABLE IF NOT EXISTS maintenance_requests (
        id INT AUTO_INCREMENT PRIMARY KEY, asset_id INT, issue TEXT,
        priority VARCHAR(20) DEFAULT 'Medium', status VARCHAR(30) DEFAULT 'Pending')""")
    cur.execute("""CREATE TABLE IF NOT EXISTS login_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employee_id INT,
        portal VARCHAR(50),
        login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""")
    conn.commit(); cur.close(); conn.close()

    # Seed only if no admin exists yet
    admin = query("SELECT id FROM employees WHERE role='Admin'", fetch='one')
    if not admin:
        dept = query("SELECT id FROM departments LIMIT 1", fetch='one')
        if not dept:
            query("INSERT INTO departments (name, status) VALUES (%s,%s)", ('Unassigned','Active'), commit=True)
        query("""INSERT INTO employees (name,email,password_hash,department_id,role)
            VALUES (%s,%s,%s,1,'Admin')""",
            ('System Admin','admin123@gmail.com', generate_password_hash('admin @123')), commit=True)
        print("Seeded admin: admin123@gmail.com / admin @123")

# ---------- Auth Helpers ----------
def logged_in(): return 'uid' in session
def can_manage_assets(): return session.get('role') in ('Admin','Asset Manager')
def admin_only(): return session.get('role') == 'Admin'
def can_approve(): return session.get('role') in ('Admin','Asset Manager')

# ---------- Auth Routes ----------
@app.route('/')
def portal_select():
    return render_template('all.html', page='portal_select')

@app.route('/signup', methods=['GET','POST'])
def signup():
    if request.method == 'POST':
        existing = query("SELECT id FROM employees WHERE email=%s", (request.form['email'],), fetch='one')
        if existing:
            return render_template('all.html', page='signup', error='Email already registered')
        query("""INSERT INTO employees (name,email,password_hash,department_id,role)
            VALUES (%s,%s,%s,1,'Employee')""",
            (request.form['name'], request.form['email'], generate_password_hash(request.form['password'])), commit=True)
        return redirect('/login')
    return render_template('all.html', page='signup')

@app.route('/login', methods=['GET','POST'])
def login():
    if request.method == 'POST':
        portal = request.form.get('portal','')
        user = query("SELECT * FROM employees WHERE email=%s", (request.form['email'],), fetch='one')
        if user and check_password_hash(user['password_hash'], request.form['password']):
            if portal and portal != user['role']:
                return render_template('all.html', page='login', portal=portal,
                    error=f"This account is not registered as {portal}")
            query("INSERT INTO login_history (employee_id, portal) VALUES (%s,%s)",
                (user['id'], portal or None), commit=True)
            session['uid']=user['id']; session['role']=user['role']; session['name']=user['name']
            return redirect('/dashboard')
        return render_template('all.html', page='login', portal=request.form.get('portal',''),
            error='Invalid credentials')
    portal = request.args.get('portal','')
    return render_template('all.html', page='login', portal=portal)

@app.route('/logout')
def logout():
    session.clear(); return redirect('/login')

# ---------- Dashboard ----------
@app.route('/dashboard')
def dashboard():
    if not logged_in(): return redirect('/login')
    role = session['role']
    if role in ('Admin','Asset Manager'):
        available = query("SELECT COUNT(*) c FROM assets WHERE status='Available'", fetch='one')['c']
        allocated = query("SELECT COUNT(*) c FROM assets WHERE status='Allocated'", fetch='one')['c']
        overdue = query("SELECT COUNT(*) c FROM allocations WHERE status='Active' AND expected_return < CURDATE()", fetch='one')['c']
    elif role == 'Department Head':
        dept_id = query("SELECT department_id FROM employees WHERE id=%s", (session['uid'],), fetch='one')['department_id']
        allocated = query("SELECT COUNT(*) c FROM allocations WHERE department_id=%s AND status='Active'", (dept_id,), fetch='one')['c']
        available = allocated
        overdue = query("SELECT COUNT(*) c FROM allocations WHERE department_id=%s AND status='Active' AND expected_return < CURDATE()", (dept_id,), fetch='one')['c']
    else:
        available = 0
        allocated = query("SELECT COUNT(*) c FROM allocations WHERE employee_id=%s AND status='Active'", (session['uid'],), fetch='one')['c']
        overdue = query("SELECT COUNT(*) c FROM allocations WHERE employee_id=%s AND status='Active' AND expected_return < CURDATE()", (session['uid'],), fetch='one')['c']
    return render_template('all.html', page='dashboard', role=role, name=session['name'],
        available=available, allocated=allocated, overdue=overdue)

# ---------- Org Setup ----------
@app.route('/org-setup')
def org_setup():
    if not logged_in(): return redirect('/login')
    if not admin_only(): return "Access denied: Admin only", 403
    departments = query("SELECT * FROM departments", fetch='all')
    categories = query("SELECT * FROM categories", fetch='all')
    employees = query("""SELECT e.*, d.name as dept_name FROM employees e
        LEFT JOIN departments d ON e.department_id=d.id""", fetch='all')
    return render_template('all.html', page='org_setup', tab=request.args.get('tab','departments'),
        departments=departments, categories=categories, employees=employees)

@app.route('/org-setup/department/add', methods=['POST'])
def add_department():
    if not admin_only(): return "Access denied", 403
    query("INSERT INTO departments (name, head_id, parent_id, status) VALUES (%s,%s,%s,%s)",
        (request.form['name'], request.form.get('head_id') or None,
         request.form.get('parent_id') or None, request.form.get('status','Active')), commit=True)
    return redirect('/org-setup?tab=departments')

@app.route('/org-setup/category/add', methods=['POST'])
def add_category():
    if not admin_only(): return "Access denied", 403
    query("INSERT INTO categories (name) VALUES (%s)", (request.form['name'],), commit=True)
    return redirect('/org-setup?tab=categories')

@app.route('/org-setup/employee/promote', methods=['POST'])
def promote_employee():
    if not admin_only(): return "Access denied", 403
    query("UPDATE employees SET role=%s WHERE id=%s", (request.form['role'], request.form['employee_id']), commit=True)
    return redirect('/org-setup?tab=employees')

# ---------- Assets ----------
@app.route('/assets')
def assets_list():
    if not logged_in(): return redirect('/login')
    q = request.args.get('q',''); category = request.args.get('category',''); status = request.args.get('status','')
    sql = "SELECT a.*, c.name as cat_name FROM assets a LEFT JOIN categories c ON a.category_id=c.id WHERE 1=1"
    params = []
    if q: sql += " AND (a.tag LIKE %s OR a.serial_number LIKE %s OR a.name LIKE %s)"; params += [f'%{q}%']*3
    if category: sql += " AND a.category_id=%s"; params.append(category)
    if status: sql += " AND a.status=%s"; params.append(status)
    assets = query(sql, tuple(params), fetch='all')
    categories = query("SELECT * FROM categories", fetch='all')
    return render_template('all.html', page='assets', assets=assets, categories=categories, can_manage=can_manage_assets(), q=q)

@app.route('/assets/register', methods=['GET','POST'])
def register_asset():
    if not can_manage_assets(): return "Access denied", 403
    if request.method == 'POST':
        last = query("SELECT id FROM assets ORDER BY id DESC LIMIT 1", fetch='one')
        tag = f"AF-{(last['id']+1 if last else 1):04d}"
        query("""INSERT INTO assets (tag,name,category_id,serial_number,acquisition_date,
            acquisition_cost,`condition`,location,bookable,status) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,'Available')""",
            (tag, request.form['name'], request.form['category_id'], request.form['serial_number'],
             request.form['acquisition_date'], request.form.get('acquisition_cost',0),
             request.form.get('condition','Good'), request.form['location'],
             1 if request.form.get('bookable') else 0), commit=True)
        return redirect('/assets')
    categories = query("SELECT * FROM categories", fetch='all')
    return render_template('all.html', page='asset_form', categories=categories)

# ---------- Allocation & Transfer ----------
@app.route('/allocation')
def allocation_view():
    if not logged_in(): return redirect('/login')
    asset_id = request.args.get('asset_id')
    assets = query("SELECT * FROM assets", fetch='all')
    current = None; history = []
    if asset_id:
        current = query("""SELECT al.*, e.name as emp_name, e.id as emp_id, d.name as dept_name
            FROM allocations al LEFT JOIN employees e ON al.employee_id=e.id
            LEFT JOIN departments d ON al.department_id=d.id
            WHERE al.asset_id=%s AND al.status='Active'""", (asset_id,), fetch='one')
        history = query("""SELECT al.*, e.name as emp_name FROM allocations al
            LEFT JOIN employees e ON al.employee_id=e.id WHERE al.asset_id=%s ORDER BY al.id DESC""", (asset_id,), fetch='all')
    employees = query("SELECT * FROM employees", fetch='all')
    return render_template('all.html', page='allocation', assets=assets, asset_id=asset_id,
        current=current, history=history, employees=employees, can_manage=can_manage_assets())

@app.route('/allocation/allocate', methods=['POST'])
def allocate_asset():
    if not can_manage_assets(): return "Access denied", 403
    asset_id = request.form['asset_id']
    existing = query("SELECT * FROM allocations WHERE asset_id=%s AND status='Active'", (asset_id,), fetch='one')
    if existing: return redirect(f'/allocation?asset_id={asset_id}')
    query("""INSERT INTO allocations (asset_id,employee_id,department_id,allocated_date,expected_return,status)
        VALUES (%s,%s,%s,CURDATE(),%s,'Active')""",
        (asset_id, request.form['employee_id'], request.form.get('department_id'), request.form.get('expected_return')), commit=True)
    query("UPDATE assets SET status='Allocated' WHERE id=%s", (asset_id,), commit=True)
    return redirect(f'/allocation?asset_id={asset_id}')

@app.route('/allocation/transfer', methods=['POST'])
def request_transfer():
    query("""INSERT INTO transfer_requests (asset_id,from_employee_id,to_employee_id,reason,status)
        VALUES (%s,%s,%s,%s,'Requested')""",
        (request.form['asset_id'], request.form['from_employee_id'], request.form['to_employee_id'], request.form.get('reason','')), commit=True)
    return redirect(f"/allocation?asset_id={request.form['asset_id']}")

@app.route('/allocation/return', methods=['POST'])
def return_asset():
    if not can_manage_assets(): return "Access denied", 403
    asset_id = request.form['asset_id']
    query("""UPDATE allocations SET status='Returned', actual_return=CURDATE(), return_notes=%s
        WHERE asset_id=%s AND status='Active'""", (request.form.get('return_notes',''), asset_id), commit=True)
    query("UPDATE assets SET status='Available' WHERE id=%s", (asset_id,), commit=True)
    return redirect(f'/allocation?asset_id={asset_id}')

# ---------- Resource Booking ----------
@app.route('/booking')
def booking_view():
    if not logged_in(): return redirect('/login')
    resources = query("SELECT * FROM assets WHERE bookable=1", fetch='all')
    resource_id = request.args.get('resource_id')
    bookings = []
    if resource_id:
        bookings = query("""SELECT b.*, e.name as emp_name FROM bookings b
            JOIN employees e ON b.employee_id=e.id WHERE b.asset_id=%s AND b.status!='Cancelled'
            ORDER BY b.booking_date, b.start_time""", (resource_id,), fetch='all')
    return render_template('all.html', page='booking', resources=resources, resource_id=resource_id, bookings=bookings)

@app.route('/booking/create', methods=['POST'])
def create_booking():
    asset_id = request.form['asset_id']; date = request.form['booking_date']
    start = request.form['start_time']; end = request.form['end_time']
    overlap = query("""SELECT * FROM bookings WHERE asset_id=%s AND booking_date=%s
        AND status!='Cancelled' AND start_time < %s AND end_time > %s""", (asset_id, date, end, start), fetch='one')
    if overlap: return redirect(f'/booking?resource_id={asset_id}&error=conflict')
    query("""INSERT INTO bookings (asset_id,employee_id,booking_date,start_time,end_time,status)
        VALUES (%s,%s,%s,%s,%s,'Upcoming')""", (asset_id, session['uid'], date, start, end), commit=True)
    return redirect(f'/booking?resource_id={asset_id}')

@app.route('/booking/cancel/<int:booking_id>', methods=['POST'])
def cancel_booking(booking_id):
    query("UPDATE bookings SET status='Cancelled' WHERE id=%s", (booking_id,), commit=True)
    return redirect(request.referrer or '/booking')

# ---------- Maintenance ----------
@app.route('/maintenance')
def maintenance_view():
    if not logged_in(): return redirect('/login')
    requests_ = query("""SELECT m.*, a.tag, a.name FROM maintenance_requests m
        JOIN assets a ON m.asset_id=a.id ORDER BY m.id DESC""", fetch='all')
    assets = query("SELECT * FROM assets WHERE status IN ('Available','Allocated')", fetch='all')
    columns = ['Pending','Approved','Technician Assigned','In Progress','Resolved']
    grouped = {c: [r for r in requests_ if r['status']==c] for c in columns}
    return render_template('all.html', page='maintenance', grouped=grouped, columns=columns,
        assets=assets, can_approve=can_approve())

@app.route('/maintenance/raise', methods=['POST'])
def raise_maintenance():
    query("""INSERT INTO maintenance_requests (asset_id,issue,priority,status) VALUES (%s,%s,%s,'Pending')""",
        (request.form['asset_id'], request.form['issue'], request.form.get('priority','Medium')), commit=True)
    return redirect('/maintenance')

@app.route('/maintenance/advance/<int:req_id>', methods=['POST'])
def advance_maintenance(req_id):
    if not can_approve(): return "Access denied", 403
    req = query("SELECT * FROM maintenance_requests WHERE id=%s", (req_id,), fetch='one')
    flow = ['Pending','Approved','Technician Assigned','In Progress','Resolved']
    next_status = flow[flow.index(req['status'])+1] if req['status'] in flow[:-1] else req['status']
    query("UPDATE maintenance_requests SET status=%s WHERE id=%s", (next_status, req_id), commit=True)
    if next_status == 'Approved':
        query("UPDATE assets SET status='Under Maintenance' WHERE id=%s", (req['asset_id'],), commit=True)
    if next_status == 'Resolved':
        query("UPDATE assets SET status='Available' WHERE id=%s", (req['asset_id'],), commit=True)
    return redirect('/maintenance')

# ---------- Reports ----------
@app.route('/reports')
def reports():
    if not logged_in(): return redirect('/login')
    dept_summary = query("""SELECT d.name as dept, COUNT(al.id) as total FROM departments d
        LEFT JOIN allocations al ON al.department_id=d.id AND al.status='Active' GROUP BY d.id""", fetch='all')
    cat_util = query("""SELECT c.name as category, COUNT(a.id) as count FROM categories c
        LEFT JOIN assets a ON a.category_id=c.id GROUP BY c.id""", fetch='all')
    idle = query("SELECT tag, name, location FROM assets WHERE status='Available' LIMIT 5", fetch='all')
    return render_template('all.html', page='reports', dept_summary=dept_summary, cat_util=cat_util, idle=idle)

@app.route('/reports/export')
def export_reports():
    rows = query("""SELECT a.tag, a.name, a.status, a.location, c.name as category
        FROM assets a LEFT JOIN categories c ON a.category_id=c.id""", fetch='all')
    output = io.StringIO(); writer = csv.writer(output)
    writer.writerow(['Tag','Name','Status','Location','Category'])
    for r in rows: writer.writerow([r['tag'],r['name'],r['status'],r['location'],r['category']])
    return Response(output.getvalue(), mimetype='text/csv', headers={'Content-Disposition':'attachment;filename=asset_report.csv'})

# ---------- Startup ----------
if __name__ == '__main__':
    init_db()
    app.run(debug=True)