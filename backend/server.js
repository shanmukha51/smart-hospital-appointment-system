
const express = require("express");
const cors = require("cors");
const pool = require("./db");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

// HOME ROUTE
app.get("/", (req, res) => {
    res.send("Smart Hospital API is running!");
});

// TEST DATABASE CONNECTION
app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT current_database() AS database_name"
        );

        res.json({
            message: "Database connected successfully!",
            database: result.rows[0].database_name
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// GET ALL DOCTORS
app.get("/api/doctors", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM doctors ORDER BY doctor_id"
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Unable to fetch doctors"
        });
    }
});

// REGISTER A NEW PATIENT
app.post("/api/patients", async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            gender,
            date_of_birth
        } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                message: "Name and email are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO patients
            (name, email, phone, gender, date_of_birth)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                name,
                email,
                phone || null,
                gender || null,
                date_of_birth || null
            ]
        );

        res.status(201).json({
            message: "Patient registered successfully!",
            patient: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "This email is already registered"
            });
        }

        res.status(500).json({
            message: "Patient registration failed"
        });
    }
});

// GET ALL PATIENTS
app.get("/api/patients", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM patients ORDER BY patient_id"
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Unable to fetch patients"
        });
    }
});

// GET DOCTOR AVAILABILITY
app.get("/api/availability/:doctorId", async (req, res) => {
    try {
        const { doctorId } = req.params;

        const result = await pool.query(
            `SELECT availability_id, doctor_id,
                    available_date, start_time,
                    end_time, is_available
             FROM doctor_availability
             WHERE doctor_id = $1
             AND is_available = TRUE
             AND available_date >= CURRENT_DATE
             ORDER BY available_date, start_time`,
            [doctorId]
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Unable to fetch doctor availability"
        });
    }
});

// BOOK AN APPOINTMENT
app.post("/api/appointments", async (req, res) => {
    try {
        const {
            patient_id,
            doctor_id,
            appointment_date,
            appointment_time,
            reason
        } = req.body;

        // Validate required fields
        if (
            !patient_id ||
            !doctor_id ||
            !appointment_date ||
            !appointment_time ||
            !reason
        ) {
            return res.status(400).json({
                message: "Please provide all appointment details"
            });
        }

        // Check patient exists
        const patient = await pool.query(
            "SELECT patient_id FROM patients WHERE patient_id = $1",
            [patient_id]
        );

        if (patient.rows.length === 0) {
            return res.status(404).json({
                message: "Patient not found. Please register first."
            });
        }

        // Check doctor exists
        const doctor = await pool.query(
            "SELECT doctor_id FROM doctors WHERE doctor_id = $1",
            [doctor_id]
        );

        if (doctor.rows.length === 0) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        // Check doctor availability
        const availability = await pool.query(
            `SELECT availability_id
             FROM doctor_availability
             WHERE doctor_id = $1
             AND available_date = $2
             AND is_available = TRUE
             AND $3::time >= start_time
             AND ($3::time + INTERVAL '30 minutes') <= end_time`,
            [doctor_id, appointment_date, appointment_time]
        );

        if (availability.rows.length === 0) {
            return res.status(400).json({
                message: "Doctor is not available at this date and time"
            });
        }

        // Check existing booking
        const existingBooking = await pool.query(
            `SELECT appointment_id
             FROM appointments
             WHERE doctor_id = $1
             AND appointment_date = $2
             AND appointment_time = $3
             AND status IS DISTINCT FROM 'Cancelled'`,
            [doctor_id, appointment_date, appointment_time]
        );

        if (existingBooking.rows.length > 0) {
            return res.status(409).json({
                message: "This time slot is already booked"
            });
        }

        // Insert appointment
        const result = await pool.query(
            `INSERT INTO appointments
            (patient_id, doctor_id, appointment_date,
             appointment_time, status, reason)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                patient_id,
                doctor_id,
                appointment_date,
                appointment_time,
                "Booked",
                reason
            ]
        );

        res.status(201).json({
            message: "Appointment booked successfully!",
            appointment: result.rows[0]
        });

    } catch (error) {
        console.error("Appointment booking error:", error);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "This time slot is already booked"
            });
        }

        res.status(500).json({
            message: "Unable to book appointment",
            error: error.message
        });
    }
});

// GET ALL APPOINTMENTS
app.get("/api/appointments", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                a.appointment_id,
                p.name AS patient_name,
                d.name AS doctor_name,
                d.specialization,
                a.appointment_date,
                a.appointment_time,
                a.status,
                a.reason,
                a.created_at
             FROM appointments a
             JOIN patients p
                ON a.patient_id = p.patient_id
             JOIN doctors d
                ON a.doctor_id = d.doctor_id
             ORDER BY a.appointment_id DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Unable to fetch appointments"
        });
    }
});

// CANCEL AN APPOINTMENT
app.put("/api/appointments/:id/cancel", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE appointments
             SET status = 'Cancelled'
             WHERE appointment_id = $1
             AND status = 'Booked'
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Appointment not found or already cancelled"
            });
        }

        res.json({
            message: "Appointment cancelled successfully!",
            appointment: result.rows[0]
        });

    } catch (error) {
        console.error("Cancellation error:", error.message);

        res.status(500).json({
            message: "Unable to cancel appointment"
        });
    }
});

// GET APPOINTMENTS FOR A PARTICULAR DOCTOR
app.get("/api/appointments/doctor/:doctorId", async (req, res) => {
    try {
        const { doctorId } = req.params;

        const result = await pool.query(
            `SELECT
                a.appointment_id,
                p.name AS patient_name,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status
             FROM appointments a
             JOIN patients p ON a.patient_id = p.patient_id
             WHERE a.doctor_id = $1
             ORDER BY a.appointment_date, a.appointment_time`,
            [doctorId]
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to fetch appointments"
        });
    }
});

// MARK APPOINTMENT AS COMPLETED
app.put("/api/appointments/:id/complete", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE appointments
             SET status = 'Completed'
             WHERE appointment_id = $1
             AND status = 'Booked'
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Appointment not found or cannot be completed"
            });
        }

        res.json({
            message: "Appointment marked as Completed successfully!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to complete appointment"
        });
    }
});

// GET APPOINTMENT HISTORY FOR A PATIENT
app.get("/api/appointments/patient/:patientId", async (req, res) => {
    try {
        const { patientId } = req.params;

        const result = await pool.query(
            `SELECT
                a.appointment_id,
                d.name AS doctor_name,
                d.specialization,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status
             FROM appointments a
             JOIN doctors d
                ON a.doctor_id = d.doctor_id
             WHERE a.patient_id = $1
             ORDER BY a.appointment_date DESC,
                      a.appointment_time DESC`,
            [patientId]
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Appointment history error:", error);

        res.status(500).json({
            message: "Unable to fetch appointment history"
        });
    }
});

// START SERVER
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
