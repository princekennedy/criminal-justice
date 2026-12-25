-- ShieldOps RMS — seed data (mirrors frontend lib/seed.ts)

-- ============ Permissions ============

INSERT INTO permissions (code, description) VALUES
    ('admin:users',      'Administer users, roles and permissions'),
    ('cases:read',       'View criminal cases'),
    ('cases:create',     'Create criminal cases'),
    ('cases:update',     'Update criminal cases'),
    ('cases:delete',     'Delete criminal cases'),
    ('suspects:read',    'View suspects'),
    ('suspects:create',  'Create suspects'),
    ('suspects:update',  'Update suspects'),
    ('suspects:delete',  'Delete suspects'),
    ('victims:read',     'View victims and witnesses'),
    ('victims:create',   'Create victims and witnesses'),
    ('victims:update',   'Update victims and witnesses'),
    ('victims:delete',   'Delete victims and witnesses'),
    ('evidence:read',    'View evidence items'),
    ('evidence:create',  'Create evidence items'),
    ('evidence:update',  'Update evidence items'),
    ('evidence:delete',  'Delete evidence items'),
    ('belongings:read',  'View personal belongings'),
    ('belongings:create','Create personal belongings'),
    ('belongings:update','Update personal belongings'),
    ('belongings:delete','Delete personal belongings'),
    ('traffic:read',     'View traffic reports'),
    ('traffic:create',   'Create traffic reports'),
    ('traffic:update',   'Update traffic reports'),
    ('traffic:delete',   'Delete traffic reports'),
    ('civil:read',       'View civil cases'),
    ('civil:create',     'Create civil cases'),
    ('civil:update',     'Update civil cases'),
    ('civil:delete',     'Delete civil cases'),
    ('dormant:read',     'View dormant cases'),
    ('dormant:create',   'Create dormant cases'),
    ('dormant:update',   'Update dormant cases'),
    ('dormant:delete',   'Delete dormant cases'),
    ('fieldlogs:read',   'View field logs'),
    ('fieldlogs:create', 'Create field logs'),
    ('fieldlogs:update', 'Update field logs'),
    ('fieldlogs:delete', 'Delete field logs'),
    ('documents:read',   'View documents'),
    ('documents:upload', 'Upload documents'),
    ('documents:download','Download documents'),
    ('documents:delete', 'Delete documents'),
    ('tasks:read',       'View tasks'),
    ('tasks:create',     'Create tasks'),
    ('tasks:update',     'Update tasks'),
    ('tasks:delete',     'Delete tasks'),
    ('board:manage',     'Manage board members (admin only)'),
    ('vault:manage',     'Manage cloud vault (admin only)'),
    ('audit:read',       'View audit logs (admin only)'),
    ('audit:create',     'Create audit log entries');

-- ============ Roles ============

INSERT INTO roles (code, name, description) VALUES
    ('SUPER_ADMIN',    'Super Admin',     'Full system access including board and vault'),
    ('OFFICER',        'Officer',         'Front-line officer: intake, cases, evidence, field logs'),
    ('DETECTIVE',      'Detective',       'Investigative access incl. suspects, biometrics, dormant cases'),
    ('CIVIL_REGISTRAR','Civil Registrar', 'Civil registry: marriages, divorces, property disputes');

-- SUPER_ADMIN gets every permission
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.code = 'SUPER_ADMIN';

-- OFFICER: operational modules, no deletes on oversight modules
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r JOIN permissions p ON true
WHERE r.code = 'OFFICER'
  AND p.code NOT LIKE 'admin:%'
  AND p.code NOT IN ('board:manage', 'vault:manage', 'audit:read', 'audit:create')
  AND p.code NOT LIKE '%:delete';

-- DETECTIVE: same operational set plus dormant delete
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r JOIN permissions p ON true
WHERE r.code = 'DETECTIVE'
  AND p.code NOT LIKE 'admin:%'
  AND p.code NOT IN ('board:manage', 'vault:manage', 'audit:read', 'audit:create', 'civil:%')
  AND (p.code NOT LIKE '%:delete' OR p.code = 'dormant:delete');

-- CIVIL_REGISTRAR: civil registry plus read access to cases/documents/tasks
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r JOIN permissions p ON true
WHERE r.code = 'CIVIL_REGISTRAR'
  AND (
      p.code LIKE 'civil:%'
      OR p.code IN ('cases:read', 'documents:read', 'documents:upload', 'documents:download',
                    'tasks:read', 'tasks:create', 'tasks:update')
  );

-- ============ Default admin user (admin / admin123, bcrypt) ============

INSERT INTO users (username, password_hash, full_name, badge_id, unit, active) VALUES
    ('admin', '$2a$10$sTcmsq1JoL7deUVJCscBJ.o.70LNWsotI99Qf/Z1qbF0zN/Xk3bWK',
     'System Administrator', 'HQ-0001', 'Central HQ Unit 01', TRUE);

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r
WHERE u.username = 'admin' AND r.code = 'SUPER_ADMIN';

-- ============ Criminal cases ============

INSERT INTO cases (ref_number, type, source, arrest_status, location, appearance_date,
                   prosecutor, defense_lawyer, assigned_team, department, statement,
                   recorded_by, created_at) VALUES
    ('CR-2026-0481', 'Armed Robbery', 'Field Arrest', 'In Custody - Pending Bail',
     'Nketa 6 Shopping Centre, Bulawayo South', '2026-12-24 09:00+02',
     'Adv. P. Gumbo', 'T. Ndlovu Legal', 'Det. Farai Chikomo (Central HQ)',
     'CID Homicide & Robbery',
     'Two suspects entered the store at 08:05 AM and demanded cash from the register.',
     'Cmdr. Tendai Moyo', '2026-12-20 08:15+02'),
    ('CR-2026-0480', 'Burglary & Theft', 'Walk-In Report', 'Summons Issued / Ref # & Date',
     'Hillside, Bulawayo', '2026-12-29 10:00+02',
     'Pending Assignment', 'None Recorded', 'Unassigned',
     'Station Intake',
     'White sedan observed leaving the gate around 02:15 PM with stolen electronics.',
     'Sgt. Nyasha Mhlanga', '2026-12-19 14:30+02'),
    ('CR-2026-0479', 'Assault GBH', 'Field Arrest', 'Released on Bail',
     'Belmont Industrial Area', '2027-01-06 09:00+02',
     'Adv. L. Banda', 'M. Zhou Attorneys', 'Sgt. Nyasha Mhlanga (Northside Precinct)',
     'Forensics Lab',
     'Altercation near warehouse gate resulting in lacerations.',
     'Cmdr. Tendai Moyo', '2026-12-18 21:00+02');

-- ============ Suspects ============

INSERT INTO suspects (ref_number, case_id, name, id_number, dob, next_of_kin, biometrics, created_at) VALUES
    ('SUS-101',
     (SELECT id FROM cases WHERE ref_number = 'CR-2026-0481'),
     'Dumisani Nkomo', '08-294812-M-42', '1991-04-12', 'Grace Nkomo (Sister)',
     '{"fingerprint":{"captured":true,"hash":"FP-88A4-99C1"},"facial":{"captured":true,"score":"96.4% Match"},"voice":{"captured":false,"id":""},"dna":{"captured":true,"kit":"DNA-KIT-4410"}}'::jsonb,
     '2026-12-20 09:02+02'),
    ('SUS-102',
     (SELECT id FROM cases WHERE ref_number = 'CR-2026-0479'),
     'Kelvin Sibanda', '08-412908-K-19', '1998-09-23', 'Peter Sibanda (Father)',
     '{"fingerprint":{"captured":true,"hash":"FP-33F1-77D2"},"facial":{"captured":false,"score":""},"voice":{"captured":false,"id":""},"dna":{"captured":false,"kit":""}}'::jsonb,
     '2026-12-18 21:30+02');

INSERT INTO suspect_prior_arrests (suspect_id, arrest_date, charge, outcome) VALUES
    ((SELECT id FROM suspects WHERE ref_number = 'SUS-101'), '2023-05-14', 'Theft of Motor Vehicle', '18 Months Suspended'),
    ((SELECT id FROM suspects WHERE ref_number = 'SUS-101'), '2021-11-02', 'Unlawful Entry', 'Fine Paid ($200)');

-- ============ Victims & witnesses ============

INSERT INTO victims (ref_number, case_id, role, name, id_number, next_of_kin, statement, created_at) VALUES
    ('VIC-201',
     (SELECT id FROM cases WHERE ref_number = 'CR-2026-0481'), 'VICTIM',
     'Sifiso Khumalo', '08-112233-X-05', 'Thandi Khumalo (+263 77 334 9902)',
     'Store manager on duty during armed robbery. Minor bruising.',
     '2026-12-20 08:30+02'),
    ('WIT-301',
     (SELECT id FROM cases WHERE ref_number = 'CR-2026-0480'), 'WITNESS',
     'Grace Mpofu', '08-554421-W-81', 'John Mpofu (+263 77 880 1122)',
     'Neighbour who witnessed the white sedan leaving the scene.',
     '2026-12-19 15:00+02');

-- ============ Evidence ============

INSERT INTO evidence_items (ref_number, case_id, description, storage_bin, status, created_at) VALUES
    ('EV-001',
     (SELECT id FROM cases WHERE ref_number = 'CR-2026-0481'),
     'Black 9mm Replica Pistol', 'Vault A-04', 'Stored', '2026-12-20 10:00+02'),
    ('EV-002',
     (SELECT id FROM cases WHERE ref_number = 'CR-2026-0481'),
     'Fingerprinted Padlock', 'Forensics Lab', 'Stored', '2026-12-20 10:05+02');

-- ============ Personal belongings ============

INSERT INTO personal_belongings (ref_number, case_id, suspect_name, item, storage_bin, status, returned_at, created_at) VALUES
    ('PB-901',
     (SELECT id FROM cases WHERE ref_number = 'CR-2026-0481'),
     'Dumisani Nkomo', 'Samsung Galaxy A14 + Leather Wallet ($45)',
     'Locker B-12', 'Stored', NULL, '2026-12-20 10:20+02'),
    ('PB-902',
     (SELECT id FROM cases WHERE ref_number = 'CR-2026-0479'),
     'Kelvin Sibanda', 'Silver Watch & House Keys',
     'Locker C-04', 'Returned to Owner', '2026-12-19 11:05+02', '2026-12-18 22:00+02');

-- ============ Traffic reports ============

INSERT INTO traffic_reports (ref_number, report_date, location, plate, reg_status, license_no,
                             license_status, victim_statement, fault_statement, hospital_files,
                             scene_photos, court, judge, lawyers, settlement, insurance_status,
                             created_at) VALUES
    ('TR-2026-104', '2026-12-21', 'Khami Road / Belmont Junction', 'AFX-4821',
     'Legally Registered', 'DL-88412-ZW', 'Valid License',
     'Proceeding through green light when oncoming sedan failed to brake.',
     'Wet road surface caused delayed braking at intersection.',
     '["Mpilo_Hospital_Report_104.pdf"]'::jsonb,
     '["Scene_Rear_Impact_01.jpg"]'::jsonb,
     'Bulawayo Traffic Court', 'Hon. M. Ncube',
     'Claimant: K. Moyo Law | Defense: S. Dube Legal',
     'Out-of-court damages agreement: $2,400',
     'Claim Approved — Refund Pending ($2,400)',
     '2026-12-21 08:00+02');

-- ============ Civil cases ============

INSERT INTO civil_cases (ref_number, category, title, parties, registrar, status, details, created_at) VALUES
    ('CV-2026-881', 'Wedding Registry / Marriage Licenses', 'Moyo & Ncube Marriage Registration',
     'Takudzwa Moyo & Lindiwe Ncube', 'Mrs. E. Sibanda', 'License Issued',
     'Witnesses verified; civil ceremony booked for 28 Dec 2026.', '2026-12-20 09:00+02'),
    ('CV-2026-882', 'Divorce Processes', 'Ndlovu vs. Ndlovu Dissolution',
     'Peter Ndlovu / Sarah Ndlovu', 'Mediator A. Phiri', 'Mediation Scheduled',
     'Separation date: 10 Jun 2025. Joint child custody plan under review.', '2026-12-19 10:00+02'),
    ('CV-2026-883', 'Property & Land Disputes', 'Stand 4412 Boundary Claim',
     'J. Khumalo / Apex Estates', 'Reg. B. Chikomo', 'Hearing Pending',
     'Surveyor report submitted for northern boundary fence dispute.', '2026-12-18 14:00+02');

-- ============ Dormant cases ============

INSERT INTO dormant_cases (ref_number, title, days_inactive, last_activity, missing_item, assigned_to, severity, created_at) VALUES
    ('DM-2024-019', 'Warehouse Copper Cable Theft', 412, '2025-11-05', 'Forensic CCTV Enhancement', 'Unassigned', 'Critical', '2025-11-05 09:00+02'),
    ('DM-2025-088', 'Unclaimed Hit & Run — Luveve Rd', 194, '2026-06-11', 'Witness Affidavit #2', 'Unassigned', 'High', '2026-06-11 09:00+02'),
    ('DM-2025-142', 'Fraudulent Cheque Inquiry', 118, '2026-08-26', 'Bank Statement Subpoena', 'Unassigned', 'Medium', '2026-08-26 09:00+02');

-- ============ Board members ============

INSERT INTO board_members (name, role, approved) VALUES
    ('Comm. R. Chigumba',   'Board Chair',        FALSE),
    ('Dep. Comm. T. Ndlovu', 'Operations Board',   FALSE),
    ('Dir. M. Sithole',      'Legal Oversight',    FALSE),
    ('Hon. P. Mlalazi',      'Judicial Rep',       FALSE),
    ('Insp. Gen. S. Banda',  'Internal Affairs',   FALSE);

-- ============ Audit log ============

INSERT INTO audit_logs (action, target, recorded_by, approved_by, deleted_by, source, log_time) VALUES
    ('Case Created', 'CR-2026-0481 (Armed Robbery)', 'Cmdr. Tendai Moyo', 'Auto-Verified', NULL, 'New Case Intake', '2026-12-20 08:15+02'),
    ('Biometrics Captured', 'SUS-101 (Dumisani Nkomo)', 'Det. Farai Chikomo', 'LAB-SYS', NULL, 'Accused & Biometrics', '2026-12-20 09:02+02'),
    ('Board-Approved Delete', 'CR-2026-0402 (Duplicate)', 'Cmdr. Tendai Moyo', '3/5 Board Members', 'Cmdr. Tendai Moyo', 'Super Admin & Vault', '2026-12-15 10:12+02');

-- ============ Field logs ============

INSERT INTO field_logs (officer_name, location, latitude, longitude, checked_at) VALUES
    ('Det. Farai Chikomo', 'Nketa 6 Shopping Centre', -20.1945, 28.5321, '2026-12-20 09:15+02'),
    ('Sgt. Nyasha Mhlanga', 'Hillside, Bulawayo', -20.1889, 28.6152, '2026-12-20 11:40+02');

-- ============ Cloud vault ============

INSERT INTO cloud_vault (vault_ref, original_id, title, source_module, payload,
                         deleted_by_name, approved_by_name, vault_deleted_at) VALUES
    ('CVLT-01', 'CR-2026-0402', 'Duplicate Petty Theft Report', 'Criminal Cases',
     '{"type":"Case Record","refNumber":"CR-2026-0402"}'::jsonb,
     'Cmdr. Tendai Moyo', '3/5 Board Members', '2026-12-15 10:12+02'),
    ('CVLT-02', 'DOC-881', 'Old_Scene_Photo_Blurred.jpg', 'Traffic & Accidents',
     '{"type":"Document / Photo","originalId":"DOC-881"}'::jsonb,
     'Sgt. Nyasha Mhlanga', 'User Verified', '2026-12-18 16:40+02');
