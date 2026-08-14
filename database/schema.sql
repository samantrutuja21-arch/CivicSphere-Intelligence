-- ==========================================================
-- CivicSphere AI
-- Smart City Citizen Assistance & Government Intelligence Platform
-- Database Schema
-- PostgreSQL
-- ==========================================================

DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS feedback CASCADE;
DROP TABLE IF EXISTS chat_history CASCADE;
DROP TABLE IF EXISTS service_requests CASCADE;
DROP TABLE IF EXISTS municipal_services CASCADE;
DROP TABLE IF EXISTS government_documents CASCADE;
DROP TABLE IF EXISTS government_schemes CASCADE;
DROP TABLE IF EXISTS complaint_updates CASCADE;
DROP TABLE IF EXISTS complaints CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS users CASCADE;

----------------------------------------------------------
-- USERS
----------------------------------------------------------

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,

    full_name VARCHAR(100) NOT NULL,

    email VARCHAR(120) UNIQUE NOT NULL,

    phone VARCHAR(15),

    password VARCHAR(255) NOT NULL,

    address TEXT,

    city VARCHAR(100),

    state VARCHAR(100),

    pincode VARCHAR(10),

    role VARCHAR(20) DEFAULT 'Citizen',

    email_verified BOOLEAN DEFAULT FALSE,

    otp_code VARCHAR(10),

    otp_expiry TIMESTAMP,

    last_login TIMESTAMP,

    profile_image TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

----------------------------------------------------------
-- ADMINS
----------------------------------------------------------

CREATE TABLE admins (

    admin_id SERIAL PRIMARY KEY,

    username VARCHAR(50) UNIQUE NOT NULL,

    password VARCHAR(255) NOT NULL,

    full_name VARCHAR(100),

    email VARCHAR(120),

    role VARCHAR(50) DEFAULT 'Super Admin',

    last_login TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);
----------------------------------------------------------
-- DEPARTMENTS
----------------------------------------------------------

CREATE TABLE departments (

    department_id SERIAL PRIMARY KEY,

    department_name VARCHAR(100) NOT NULL,

    officer_name VARCHAR(100),

    designation VARCHAR(100),

    email VARCHAR(120),

    phone VARCHAR(15),

    office_address TEXT

);

----------------------------------------------------------
-- COMPLAINTS
----------------------------------------------------------
CREATE TABLE complaints (

    complaint_id SERIAL PRIMARY KEY,

    user_id INTEGER REFERENCES users(user_id),

    department_id INTEGER REFERENCES departments(department_id),

    title VARCHAR(200),

    description TEXT,

    category VARCHAR(100),

    ai_predicted_category VARCHAR(100),

    priority VARCHAR(20),

    ai_predicted_priority VARCHAR(20),

    status VARCHAR(30) DEFAULT 'Pending',

    assigned_officer VARCHAR(100),

    ai_summary TEXT,

    location TEXT,

    latitude DECIMAL(10,7),

    longitude DECIMAL(10,7),

    image_path TEXT,

    ai_confidence DECIMAL(5,2),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

----------------------------------------------------------
-- COMPLAINT UPDATES
----------------------------------------------------------

CREATE TABLE complaint_updates (

    update_id SERIAL PRIMARY KEY,

    complaint_id INTEGER REFERENCES complaints(complaint_id) ON DELETE CASCADE,

    status VARCHAR(50),

    remarks TEXT,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

----------------------------------------------------------
-- GOVERNMENT SCHEMES
----------------------------------------------------------

CREATE TABLE government_schemes (

    scheme_id SERIAL PRIMARY KEY,

    scheme_name VARCHAR(200),

    category VARCHAR(100),

    description TEXT,

    eligibility TEXT,

    benefits TEXT,

    required_documents TEXT,

    official_link TEXT

);

----------------------------------------------------------
-- GOVERNMENT DOCUMENTS
----------------------------------------------------------

CREATE TABLE government_documents (

    document_id SERIAL PRIMARY KEY,

    title VARCHAR(200),

    category VARCHAR(100),

    description TEXT,

    file_name TEXT,

    file_path TEXT,

    document_source TEXT,

    uploaded_by INTEGER REFERENCES admins(admin_id),

    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);
----------------------------------------------------------
-- MUNICIPAL SERVICES
----------------------------------------------------------

CREATE TABLE municipal_services (

    service_id SERIAL PRIMARY KEY,

    service_name VARCHAR(150),

    description TEXT,

    required_documents TEXT,

    processing_time VARCHAR(50),

    service_fee NUMERIC(10,2),

    department_id INTEGER REFERENCES departments(department_id)

);

----------------------------------------------------------
-- SERVICE REQUESTS
----------------------------------------------------------

CREATE TABLE service_requests (

    request_id SERIAL PRIMARY KEY,

    service_id INTEGER REFERENCES municipal_services(service_id),

    user_id INTEGER REFERENCES users(user_id),

    request_status VARCHAR(30) DEFAULT 'Pending',

    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

----------------------------------------------------------
-- CHAT HISTORY
----------------------------------------------------------

CREATE TABLE chat_history (

    chat_id SERIAL PRIMARY KEY,

    user_id INTEGER REFERENCES users(user_id),

    question TEXT,

    answer TEXT,

    intent VARCHAR(100),

    response_time DECIMAL(5,2),

    asked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

----------------------------------------------------------
-- FEEDBACK
----------------------------------------------------------

CREATE TABLE feedback (

    feedback_id SERIAL PRIMARY KEY,

    user_id INTEGER REFERENCES users(user_id),

    rating INTEGER CHECK (rating BETWEEN 1 AND 5),

    comments TEXT,

    ai_response_rating INTEGER,

    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

----------------------------------------------------------
-- NOTIFICATIONS
----------------------------------------------------------

CREATE TABLE notifications (

    notification_id SERIAL PRIMARY KEY,

    user_id INTEGER REFERENCES users(user_id),

    title VARCHAR(150),

    message TEXT,

    notification_type VARCHAR(50),

    is_read BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

CREATE TABLE audit_logs (

    log_id SERIAL PRIMARY KEY,

    user_type VARCHAR(30),

    user_id INTEGER,

    action VARCHAR(200),

    ip_address VARCHAR(50),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

CREATE TABLE ai_logs (

    ai_log_id SERIAL PRIMARY KEY,

    complaint_id INTEGER REFERENCES complaints(complaint_id),

    model_name VARCHAR(100),

    prediction TEXT,

    confidence DECIMAL(5,2),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);