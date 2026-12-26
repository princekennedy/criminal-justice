INSERT INTO settings ("key", value, description)
VALUES
    ('portal.name', 'ShieldOps RMS', 'Portal display name'),
    ('portal.agency', 'National Police, Civil Registry & Traffic Operations Portal', 'Agency descriptor'),
    ('portal.jurisdiction', 'Bulawayo Metropolitan Province', 'Operating jurisdiction'),
    ('cases.ref_prefix', 'CR', 'Prefix used when generating criminal case reference numbers'),
    ('board.min_approvals', '3', 'Minimum board member sign-offs required before vault deletion'),
    ('session.break_minutes', '15', 'Standard officer break allowance in minutes')
ON CONFLICT ("key") DO NOTHING;
