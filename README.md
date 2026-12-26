# 🏥 Smart Hospital Appointment Management System

A web-based hospital appointment management system developed to simplify patient registration, doctor availability, appointment booking, and appointment management.

## 📌 Project Overview

The Smart Hospital Appointment Management System helps patients book appointments with doctors and allows hospital staff to manage appointments efficiently.

The system provides separate dashboards for patients, doctors, and receptionists.

## ✨ Features

### 👤 Patient

- Patient registration
- View available doctors
- Check doctor availability
- Book appointments
- View appointment history

### 🩺 Doctor

- Select doctor profile
- View scheduled appointments
- View patient details
- Mark appointments as completed

### 🏥 Receptionist

- View all appointments
- Search appointments by patient name
- Filter appointments by doctor
- Filter by appointment status and date
- Cancel appointments
- View appointment statistics
- Visualize appointment status using a pie chart

## 🛠️ Technologies Used

| Technology | Purpose                      |
| ---------- | ---------------------------- |
| HTML       | Website structure            |
| CSS        | Website styling              |
| JavaScript | Frontend functionality       |
| Node.js    | Backend runtime              |
| Express.js | Backend framework            |
| PostgreSQL | Database                     |
| pgAdmin 4  | Database management          |
| Chart.js   | Appointment statistics chart |

## 📂 Project Structure

```text
SmartHospital/
│
├── backend/
│   ├── server.js
│   ├── db.js
│   └── .env
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── patient.html
│   ├── doctor.html
│   ├── receptionist.html
│   ├── script.js
│   └── style.css
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/shanmukha51/smart-hospital-appointment-system.git
```

### 2. Open the Project

```bash
cd smart-hospital-appointment-system
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure PostgreSQL

- Open PostgreSQL using pgAdmin 4.
- Create a database named `smart_hospital`.
- Create the required tables.
- Insert doctor records and any sample data needed.

### 5. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=smart_hospital
DB_PASSWORD=your_postgres_password
DB_PORT=5432
```

Replace `your_postgres_password` with your own PostgreSQL password.

### 6. Start the Server

Run the following command from the project root:

```bash
node backend/server.js
```

Open the website in your browser using the local URL configured in your backend.

## 🗄️ Database

The project uses PostgreSQL with the following main tables:

- `patients`
- `doctors`
- `appointments`
- `doctor_availability`
- `receptionists`

## 📊 Appointment Status

Appointments can have three statuses:

- **Booked**
- **Cancelled**
- **Completed**

## 🎯 Project Objective

The main objective of this project is to develop a simple and efficient hospital appointment management system that reduces manual appointment management and provides an organized way to manage patient and doctor information.

## 👩‍💻 Author

**Shanmukha Sri Vardhani**

GitHub: [@shanmukha51](https://github.com/shanmukha51)

---

⭐ If you find this project useful, consider giving the repository a star!
