# **App Name**: MediTrack Pro

## Core Features:

- Role-Based Access Control: Implements Firebase Authentication and Firestore Security Rules to manage access for Admin, Doctor, Nurse, Patient, Labs/Radiology, and Registration/Billing roles.
- Dashboard Summaries: Provides summarized dashboards for Admins, displaying key metrics like total patients, admitted patients, staff numbers, and bed occupancy rates using data fetched from Firestore.
- Patient Records Management: Allows doctors to view complete patient histories and create/edit patient clinical write-ups, diagnoses, and treatment plans within the system.
- Medication and Drip Instructions: Enables doctors to add medicines, dosages, frequency, and duration, including instructions for nurses; nurses can update medication status with timestamps using Firestore.
- Bed Occupancy Management: Manages bed assignments, ward types, floor, and status (available/occupied/maintenance), updating bed status automatically on admission and discharge; one bed assigned to only one active patient.
- Lab and Radiology Report Uploads: Facilitates diagnostic uploads (blood tests, CT scans, MRI, X-Ray) by Labs & Radiology, attaching reports to specific patient IDs visible to doctors, nurses, and patients (read-only).
- Discharge summary report generation: Uses the available tool and patient data to assemble a detailed discharge report for patients and medical personnel.

## Style Guidelines:

- Primary color: Calm blue (#4A8FE7), evokes trust, stability, and health.
- Background color: Light grayish-blue (#E9F1FA), creates a clean, professional backdrop with minimal distraction.
- Accent color: Soft lavender (#C1A2D9), a subtle, comforting and accessible color, draws the eye for interactive elements.
- Headline font: 'Space Grotesk', sans-serif, for dashboard headings and section titles.
- Body font: 'Inter', sans-serif, for patient data, medical records, and general information; provides excellent readability and a modern feel.
- Use minimalist, clear icons in a consistent style to represent different functions, roles, and data categories.
- Employ a responsive, dashboard-based UI to display data clearly, with a focus on usability and quick access to key information.