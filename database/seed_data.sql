----------------------------------------------------------
-- ADMIN
----------------------------------------------------------

INSERT INTO admins (
    username,
    password,
    full_name,
    email,
    role
)
VALUES (
    'admin',
    'Admin@123',
    'System Administrator',
    'admin@civicsphere.ai',
    'Super Admin'
);

----------------------------------------------------------
-- DEPARTMENTS
----------------------------------------------------------

INSERT INTO departments (
department_name,
officer_name,
designation,
email,
phone,
office_address
)

VALUES

('Road Department','Rahul Patil','Road Engineer','road@pune.gov.in','9876543210','PMC Main Office'),

('Water Supply','Sneha Kulkarni','Water Officer','water@pune.gov.in','9876543211','PMC Water Department'),

('Sanitation','Amit Joshi','Sanitation Officer','sanitation@pune.gov.in','9876543212','PMC Sanitation Office'),

('Electrical','Pooja Deshmukh','Electrical Engineer','electrical@pune.gov.in','9876543213','PMC Electrical Office'),

('Health','Nikhil Shinde','Health Officer','health@pune.gov.in','9876543214','PMC Health Department'),

('Environment','Rohan More','Environment Officer','environment@pune.gov.in','9876543215','PMC Environment Office'),

('Garden','Priya Pawar','Garden Supervisor','garden@pune.gov.in','9876543216','PMC Garden Office'),

('Traffic','Kiran Patil','Traffic Officer','traffic@pune.gov.in','9876543217','PMC Traffic Department'),

('Public Works','Akash Jadhav','Executive Engineer','pwd@pune.gov.in','9876543218','PMC Public Works Department'),

('Property Tax','Neha Chavan','Tax Officer','tax@pune.gov.in','9876543219','PMC Tax Office');

----------------------------------------------------------
-- GOVERNMENT SCHEMES
----------------------------------------------------------

INSERT INTO government_schemes
(
scheme_name,
category,
description,
eligibility,
benefits,
required_documents,
official_link
)

VALUES

(
'PM Awas Yojana',
'Housing',
'Affordable housing scheme for eligible families.',
'EWS/LIG families',
'Financial assistance for home construction',
'Aadhaar Card, Income Certificate',
'https://pmaymis.gov.in'
),

(
'Ayushman Bharat',
'Health',
'Health insurance scheme for economically weaker families.',
'Eligible families',
'Free medical treatment',
'Aadhaar Card, Ration Card',
'https://pmjay.gov.in'
),

(
'PM Kisan',
'Agriculture',
'Financial assistance to farmers.',
'Small and marginal farmers',
'₹6000 per year',
'Aadhaar Card, Bank Passbook',
'https://pmkisan.gov.in'
),

(
'Skill India',
'Employment',
'Skill development and training.',
'Indian Citizens',
'Free Skill Training',
'Aadhaar Card',
'https://www.skillindia.gov.in'
),

(
'Digital India',
'Technology',
'Digital empowerment initiative.',
'All Citizens',
'Access to Digital Services',
'Aadhaar Card',
'https://digitalindia.gov.in'
);

(
'Mukhyamantri Majhi Ladki Bahin Yojana',
'Women Welfare',
'Financial assistance scheme for eligible women in Maharashtra.',
'Eligible women of Maharashtra',
'Monthly financial assistance',
'Aadhaar Card, Bank Account',
'https://ladakibahin.maharashtra.gov.in'
),

(
'Maharashtra Scholarship',
'Education',
'Scholarship for eligible students.',
'Eligible Students',
'Financial Assistance',
'Income Certificate, Aadhaar',
'https://mahadbt.maharashtra.gov.in'
),

(
'Mahatma Jyotiba Phule Jan Arogya Yojana',
'Health',
'Health insurance scheme by Maharashtra Government.',
'Eligible families',
'Cashless treatment',
'Aadhaar Card',
'https://www.jeevandayee.gov.in'
)

----------------------------------------------------------
-- MUNICIPAL SERVICES
----------------------------------------------------------

INSERT INTO municipal_services
(
service_name,
description,
required_documents,
processing_time,
service_fee,
department_id
)

VALUES

(
'Birth Certificate',
'Apply for Birth Certificate.',
'Birth Proof, Aadhaar',
'7 Days',
50,
5
),

(
'Death Certificate',
'Apply for Death Certificate.',
'Death Report',
'7 Days',
50,
5
),

(
'Water Connection',
'New Water Connection.',
'Property Documents',
'15 Days',
500,
2
),

(
'Property Tax Payment',
'Property Tax Service.',
'Property ID',
'Instant',
0,
10
),

(
'Trade License',
'Business Trade License.',
'Business Registration',
'10 Days',
1000,
9
),

(
'Garbage Collection',
'Garbage Collection Service.',
'Address Proof',
'3 Days',
100,
3
);

(
'Marriage Certificate',
'Marriage Registration Certificate.',
'Marriage Proof, Aadhaar',
'7 Days',
100,
5
),

(
'Building Permission',
'Building Construction Permission.',
'Property Documents',
'21 Days',
2000,
9
),

(
'Sewer Connection',
'New Sewer Connection.',
'Property Documents',
'15 Days',
400,
2
),

(
'Street Light Maintenance',
'Report Street Light Issue.',
'Address Details',
'3 Days',
0,
4
)
