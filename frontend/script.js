
// =====================================
// 1. PATIENT REGISTRATION
// =====================================

const patientForm = document.getElementById("patientForm");

if (patientForm) {
    patientForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const patient = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            gender: document.getElementById("gender").value,
            date_of_birth: document.getElementById("dob").value || null
        };

        const message = document.getElementById("message");

        try {
            const response = await fetch("/api/patients", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(patient)
            });

            const result = await response.json();

            message.textContent = result.message;

            if (response.ok) {
                message.style.color = "green";
                patientForm.reset();

                loadAppointmentPatients();
                loadHistoryPatients();
                loadPatients();
            } else {
                message.style.color = "red";
            }

        } catch (error) {
            message.textContent = "Unable to connect to server.";
            message.style.color = "red";
            console.error(error);
        }
    });
}


// =====================================
// 2. DISPLAY DOCTORS IN PATIENT PAGE
// =====================================

async function loadPatientDoctors() {
    const doctorList = document.getElementById("doctorList");

    if (!doctorList) return;

    try {
        const response = await fetch("/api/doctors");

        if (!response.ok) throw new Error("Unable to load doctors");

        const doctors = await response.json();

        doctorList.replaceChildren();

        doctors.forEach(doctor => {
            const card = document.createElement("div");
            card.className = "card";

            const name = document.createElement("h3");
            name.textContent = doctor.name;

            const specialization = document.createElement("p");
            specialization.textContent =
                "Specialization: " + doctor.specialization;

            const fee = document.createElement("p");
            fee.textContent =
                "Consultation Fee: ₹" + doctor.consultation_fee;

            card.append(name, specialization, fee);
            doctorList.appendChild(card);
        });

    } catch (error) {
        doctorList.textContent = "Unable to load doctors.";
        console.error(error);
    }
}


// =====================================
// 3. DOCTOR DASHBOARD
// =====================================

async function loadDoctorDashboard() {
    const dashboard = document.getElementById("doctorDashboard");

    if (!dashboard) return;

    try {
        const response = await fetch("/api/doctors");

        if (!response.ok) throw new Error("Unable to load doctors");

        const doctors = await response.json();

        dashboard.replaceChildren();

        doctors.forEach(doctor => {
            const card = document.createElement("div");
            card.className = "card";

            const name = document.createElement("h3");
            name.textContent = doctor.name;

            const specialization = document.createElement("p");
            specialization.textContent = doctor.specialization;

            const fee = document.createElement("p");
            fee.textContent = "Fee: ₹" + doctor.consultation_fee;

            card.append(name, specialization, fee);
            dashboard.appendChild(card);
        });

    } catch (error) {
        dashboard.textContent = "Unable to load doctor information.";
        console.error(error);
    }
}


// =====================================
// 4. RECEPTIONIST DASHBOARD - PATIENTS
// =====================================

async function loadPatients() {
    const patientTable = document.getElementById("patientTable");

    if (!patientTable) return;

    try {
        const response = await fetch("/api/patients");

        if (!response.ok) throw new Error("Unable to load patients");

        const patients = await response.json();

        patientTable.replaceChildren();

        patients.forEach(patient => {
            const row = document.createElement("tr");

            [
                patient.patient_id,
                patient.name,
                patient.email,
                patient.phone || "-"
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            patientTable.appendChild(row);
        });

        if (patients.length === 0) {
            patientTable.innerHTML =
                '<tr><td colspan="4">No patients registered yet.</td></tr>';
        }

    } catch (error) {
        patientTable.innerHTML =
            '<tr><td colspan="4">Unable to load patients.</td></tr>';

        console.error(error);
    }
}


// =====================================
// 5. LOAD PAGE DATA
// =====================================

loadPatientDoctors();
loadDoctorDashboard();
loadPatients();


// =====================================
// 6. APPOINTMENT ELEMENTS
// =====================================

const appointmentPatient =
    document.getElementById("appointmentPatient");

const appointmentDoctor =
    document.getElementById("appointmentDoctor");

const appointmentDate =
    document.getElementById("appointmentDate");

const appointmentTime =
    document.getElementById("appointmentTime");

const appointmentMessage =
    document.getElementById("appointmentMessage");

const appointmentForm =
    document.getElementById("appointmentForm");

let doctorAvailability = [];


// =====================================
// 7. HELPER FUNCTIONS
// =====================================

function formatDatabaseDate(value) {
    return String(value).slice(0, 10);
}

function formatDatabaseTime(value) {
    return String(value).slice(0, 5);
}

function displayDate(date) {
    const parts = formatDatabaseDate(date).split("-");

    return new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    ).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function displayTime(hour, minute) {
    return new Date(
        2000, 0, 1, hour, minute
    ).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}

function addTableCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "-";
    row.appendChild(cell);
}


// =====================================
// 8. LOAD REGISTERED PATIENTS
// =====================================

async function loadAppointmentPatients() {
    if (!appointmentPatient) return;

    try {
        const response = await fetch("/api/patients");

        if (!response.ok) throw new Error("Unable to load patients");

        const patients = await response.json();

        appointmentPatient.innerHTML =
            '<option value="">Choose a Patient</option>';

        patients.forEach(patient => {
            const option = document.createElement("option");

            option.value = patient.patient_id;
            option.textContent =
                patient.name + " (ID: " + patient.patient_id + ")";

            appointmentPatient.appendChild(option);
        });

    } catch (error) {
        console.error("Patient loading error:", error);
    }
}

loadAppointmentPatients();


// =====================================
// 9. LOAD DOCTORS INTO APPOINTMENT FORM
// =====================================

async function loadAppointmentDoctors() {
    if (!appointmentDoctor) return;

    try {
        const response = await fetch("/api/doctors");

        if (!response.ok) throw new Error("Unable to load doctors");

        const doctors = await response.json();

        appointmentDoctor.innerHTML =
            '<option value="">Choose a Doctor</option>';

        doctors.forEach(doctor => {
            const option = document.createElement("option");

            option.value = doctor.doctor_id;
            option.textContent =
                doctor.name + " - " + doctor.specialization;

            appointmentDoctor.appendChild(option);
        });

    } catch (error) {
        console.error("Doctor loading error:", error);
    }
}

loadAppointmentDoctors();


// =====================================
// 10. LOAD AVAILABLE DATES
// =====================================

if (appointmentDoctor && appointmentDate && appointmentTime) {

    appointmentDoctor.addEventListener("change", async function() {
        const doctorId = appointmentDoctor.value;

        appointmentDate.innerHTML =
            '<option value="">Choose a Date</option>';

        appointmentTime.innerHTML =
            '<option value="">Choose a Time</option>';

        doctorAvailability = [];

        if (appointmentMessage) {
            appointmentMessage.textContent = "";
        }

        if (!doctorId) return;

        try {
            const response = await fetch(
                `/api/availability/${doctorId}`
            );

            if (!response.ok) {
                throw new Error("Unable to fetch availability");
            }

            doctorAvailability = await response.json();

            if (doctorAvailability.length === 0) {
                appointmentDate.innerHTML =
                    '<option value="">No available dates</option>';
                return;
            }

            const dates = [
                ...new Set(
                    doctorAvailability.map(item =>
                        formatDatabaseDate(item.available_date)
                    )
                )
            ];

            dates.sort();

            dates.forEach(date => {
                const option = document.createElement("option");

                option.value = date;
                option.textContent = displayDate(date);

                appointmentDate.appendChild(option);
            });

        } catch (error) {
            console.error("Date loading error:", error);

            appointmentDate.innerHTML =
                '<option value="">Unable to load dates</option>';
        }
    });
}


// =====================================
// 11. LOAD AVAILABLE TIME SLOTS
// =====================================

if (appointmentDate && appointmentTime) {

    appointmentDate.addEventListener("change", function() {
        const selectedDate = appointmentDate.value;

        appointmentTime.innerHTML =
            '<option value="">Choose a Time</option>';

        if (!selectedDate) return;

        const selectedAvailability = doctorAvailability.filter(item =>
            formatDatabaseDate(item.available_date) === selectedDate
        );

        let totalSlots = 0;

        selectedAvailability.forEach(item => {
            const start = formatDatabaseTime(item.start_time);
            const end = formatDatabaseTime(item.end_time);

            const startParts = start.split(":").map(Number);
            const endParts = end.split(":").map(Number);

            let currentMinutes =
                startParts[0] * 60 + startParts[1];

            const endMinutes =
                endParts[0] * 60 + endParts[1];

            while (currentMinutes + 30 <= endMinutes) {
                const hour = Math.floor(currentMinutes / 60);
                const minute = currentMinutes % 60;

                const time =
                    String(hour).padStart(2, "0") + ":" +
                    String(minute).padStart(2, "0");

                const option = document.createElement("option");

                option.value = time;
                option.textContent = displayTime(hour, minute);

                appointmentTime.appendChild(option);

                currentMinutes += 30;
                totalSlots++;
            }
        });

        if (totalSlots === 0) {
            appointmentTime.innerHTML =
                '<option value="">No available time slots</option>';
        }
    });
}


// =====================================
// 12. BOOK APPOINTMENT
// =====================================

if (appointmentForm) {

    appointmentForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const appointment = {
            patient_id: appointmentPatient.value,
            doctor_id: appointmentDoctor.value,
            appointment_date: appointmentDate.value,
            appointment_time: appointmentTime.value,
            reason: document.getElementById("appointmentReason").value.trim()
        };

        if (
            !appointment.patient_id ||
            !appointment.doctor_id ||
            !appointment.appointment_date ||
            !appointment.appointment_time ||
            !appointment.reason
        ) {
            appointmentMessage.textContent =
                "Please fill in all appointment details.";

            appointmentMessage.style.color = "red";
            return;
        }

        try {
            const response = await fetch("/api/appointments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(appointment)
            });

            const result = await response.json();

            appointmentMessage.textContent = result.message;

            if (response.ok) {
                appointmentMessage.style.color = "green";

                appointmentForm.reset();

                loadAppointmentPatients();
                loadAppointmentDoctors();

                appointmentDate.innerHTML =
                    '<option value="">Choose a Date</option>';

                appointmentTime.innerHTML =
                    '<option value="">Choose a Time</option>';

                doctorAvailability = [];

            } else {
                appointmentMessage.style.color = "red";
            }

        } catch (error) {
            appointmentMessage.textContent =
                "Unable to connect to server.";

            appointmentMessage.style.color = "red";

            console.error("Appointment booking error:", error);
        }
    });
}


// =====================================
// 13. RECEPTIONIST DASHBOARD
// SEARCH, FILTER, STATISTICS AND CHART
// =====================================

const appointmentTable =
    document.getElementById("appointmentTable");

const searchPatient =
    document.getElementById("searchPatient");

const filterDoctor =
    document.getElementById("filterDoctor");

const filterStatus =
    document.getElementById("filterStatus");

const filterDate =
    document.getElementById("filterDate");

const resetFilters =
    document.getElementById("resetFilters");

const totalAppointments =
    document.getElementById("totalAppointments");

const bookedAppointments =
    document.getElementById("bookedAppointments");

const cancelledAppointments =
    document.getElementById("cancelledAppointments");

const completedAppointments =
    document.getElementById("completedAppointments");

let allAppointments = [];
let appointmentChart = null;


// UPDATE STATISTICS AND CHART

function updateAppointmentStats(appointments) {

    if (
        !totalAppointments ||
        !bookedAppointments ||
        !cancelledAppointments ||
        !completedAppointments
    ) {
        return;
    }

    const total = appointments.length;

    const booked = appointments.filter(
        a => a.status === "Booked"
    ).length;

    const cancelled = appointments.filter(
        a => a.status === "Cancelled"
    ).length;

    const completed = appointments.filter(
        a => a.status === "Completed"
    ).length;

    // UPDATE STATISTICS

    totalAppointments.textContent = total;
    bookedAppointments.textContent = booked;
    cancelledAppointments.textContent = cancelled;
    completedAppointments.textContent = completed;

    // UPDATE PIE CHART

    const chartCanvas =
        document.getElementById("appointmentChart");

    if (!chartCanvas || typeof Chart === "undefined") {
        return;
    }

    if (appointmentChart) {
        appointmentChart.destroy();
    }

    appointmentChart = new Chart(chartCanvas, {

        type: "pie",

        data: {
            labels: ["Booked", "Cancelled", "Completed"],

            datasets: [{
                label: "Appointments",

                data: [booked, cancelled, completed],

                backgroundColor: [
                    "#3B82F6",
                    "#EF4444",
                    "#22C55E"
                ],

                borderColor: "#ffffff",
                borderWidth: 2
            }]
        },

        options: {
            responsive: true,

            maintainAspectRatio: true,

            plugins: {
                legend: {
                    position: "bottom"
                },

                title: {
                    display: true,
                    text: "Appointment Status"
                }
            }
        }

    });
}


// LOAD DOCTORS INTO FILTER DROPDOWN

async function loadFilterDoctors() {
    if (!filterDoctor) return;

    try {
        const response = await fetch("/api/doctors");

        if (!response.ok) throw new Error("Unable to load doctors");

        const doctors = await response.json();

        filterDoctor.innerHTML =
            '<option value="">All Doctors</option>';

        doctors.forEach(doctor => {
            const option = document.createElement("option");

            option.value = doctor.name;
            option.textContent = doctor.name;

            filterDoctor.appendChild(option);
        });

    } catch (error) {
        console.error("Unable to load filter doctors:", error);
    }
}


// DISPLAY APPOINTMENTS

function displayAppointments(appointments) {
    if (!appointmentTable) return;

    appointmentTable.replaceChildren();

    if (appointments.length === 0) {
        appointmentTable.innerHTML =
            '<tr><td colspan="8">No appointments found</td></tr>';
        return;
    }

    appointments.forEach(appointment => {
        const row = document.createElement("tr");

        addTableCell(row, appointment.appointment_id);
        addTableCell(row, appointment.patient_name);
        addTableCell(row, appointment.doctor_name);
        addTableCell(row, displayDate(appointment.appointment_date));
        addTableCell(row, formatDatabaseTime(appointment.appointment_time));
        addTableCell(row, appointment.reason);
        addTableCell(row, appointment.status);

        const actionCell = document.createElement("td");

        if (appointment.status === "Booked") {
            const button = document.createElement("button");

            button.textContent = "Cancel";

            button.addEventListener("click", function() {
                cancelAppointment(appointment.appointment_id);
            });

            actionCell.appendChild(button);
        } else {
            actionCell.textContent = "No Action";
        }

        row.appendChild(actionCell);
        appointmentTable.appendChild(row);
    });
}


// APPLY SEARCH AND FILTERS

function applyAppointmentFilters() {

    const patientName =
        searchPatient?.value.toLowerCase().trim() || "";

    const doctorName = filterDoctor?.value || "";
    const status = filterStatus?.value || "";
    const selectedDate = filterDate?.value || "";

    const filteredAppointments = allAppointments.filter(appointment => {

        const matchesPatient =
            String(appointment.patient_name || "")
                .toLowerCase()
                .includes(patientName);

        const matchesDoctor =
            !doctorName || appointment.doctor_name === doctorName;

        const matchesStatus =
            !status || appointment.status === status;

        const appointmentDate =
            formatDatabaseDate(appointment.appointment_date);

        const matchesDate =
            !selectedDate || appointmentDate === selectedDate;

        return matchesPatient &&
            matchesDoctor &&
            matchesStatus &&
            matchesDate;
    });

    displayAppointments(filteredAppointments);
}


// LOAD ALL APPOINTMENTS

async function loadAppointments() {

    if (!appointmentTable) return;

    try {
        const response = await fetch("/api/appointments");

        if (!response.ok) {
            throw new Error("Unable to fetch appointments");
        }

        allAppointments = await response.json();

        // UPDATE STATISTICS AND CHART
        updateAppointmentStats(allAppointments);

        // APPLY FILTERS TO TABLE
        applyAppointmentFilters();

    } catch (error) {
        console.error("Appointment loading error:", error);

        appointmentTable.innerHTML =
            '<tr><td colspan="8">Unable to load appointments</td></tr>';
    }
}


// FILTER EVENT LISTENERS

if (searchPatient) {
    searchPatient.addEventListener("input", applyAppointmentFilters);
}

if (filterDoctor) {
    filterDoctor.addEventListener("change", applyAppointmentFilters);
}

if (filterStatus) {
    filterStatus.addEventListener("change", applyAppointmentFilters);
}

if (filterDate) {
    filterDate.addEventListener("change", applyAppointmentFilters);
}


// RESET FILTERS

if (resetFilters) {
    resetFilters.addEventListener("click", () => {
        searchPatient.value = "";
        filterDoctor.value = "";
        filterStatus.value = "";
        filterDate.value = "";

        applyAppointmentFilters();
    });
}

loadFilterDoctors();
loadAppointments();


// =====================================
// 14. CANCEL APPOINTMENT
// =====================================

async function cancelAppointment(id) {

    const confirmCancel = confirm(
        "Are you sure you want to cancel this appointment?"
    );

    if (!confirmCancel) return;

    try {
        const response = await fetch(
            `/api/appointments/${id}/cancel`,
            { method: "PUT" }
        );

        const result = await response.json();

        alert(result.message);

        if (response.ok) {
            await loadAppointments();
            loadDoctorAppointments();
        }

    } catch (error) {
        console.error("Cancellation error:", error);
        alert("Unable to cancel appointment");
    }
}


// =====================================
// 15. DOCTOR DASHBOARD - LOAD DOCTORS
// =====================================

const doctorDashboardSelect =
    document.getElementById("doctorDashboardSelect");

const doctorAppointmentTable =
    document.getElementById("doctorAppointmentTable");

async function loadDashboardDoctors() {

    if (!doctorDashboardSelect) return;

    try {
        const response = await fetch("/api/doctors");

        if (!response.ok) throw new Error("Unable to load doctors");

        const doctors = await response.json();

        doctorDashboardSelect.innerHTML =
            '<option value="">Choose a Doctor</option>';

        doctors.forEach(doctor => {
            const option = document.createElement("option");

            option.value = doctor.doctor_id;

            option.textContent =
                doctor.name + " - " + doctor.specialization;

            doctorDashboardSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Error loading doctors:", error);
    }
}

loadDashboardDoctors();


// =====================================
// 16. LOAD APPOINTMENTS FOR SELECTED DOCTOR
// =====================================

async function loadDoctorAppointments() {

    if (!doctorDashboardSelect || !doctorAppointmentTable) return;

    const doctorId = doctorDashboardSelect.value;

    if (!doctorId) {
        doctorAppointmentTable.innerHTML =
            '<tr><td colspan="7">Select a doctor to view appointments</td></tr>';
        return;
    }

    doctorAppointmentTable.innerHTML =
        '<tr><td colspan="7">Loading appointments...</td></tr>';

    try {
        const response = await fetch(
            `/api/appointments/doctor/${doctorId}`
        );

        const appointments = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load appointments");
        }

        doctorAppointmentTable.replaceChildren();

        if (appointments.length === 0) {
            doctorAppointmentTable.innerHTML =
                '<tr><td colspan="7">No appointments found</td></tr>';
            return;
        }

        appointments.forEach(appointment => {

            const row = document.createElement("tr");

            addTableCell(row, appointment.appointment_id);
            addTableCell(row, appointment.patient_name);
            addTableCell(row, displayDate(appointment.appointment_date));
            addTableCell(row, formatDatabaseTime(appointment.appointment_time));
            addTableCell(row, appointment.reason);
            addTableCell(row, appointment.status);

            const actionCell = document.createElement("td");

            if (appointment.status === "Booked") {
                const button = document.createElement("button");

                button.textContent = "Complete";

                button.addEventListener("click", function() {
                    completeAppointment(appointment.appointment_id);
                });

                actionCell.appendChild(button);

            } else {
                actionCell.textContent = "No Action";
            }

            row.appendChild(actionCell);
            doctorAppointmentTable.appendChild(row);

        });

    } catch (error) {
        console.error(error);

        doctorAppointmentTable.innerHTML =
            '<tr><td colspan="7">Unable to load appointments</td></tr>';
    }
}

if (doctorDashboardSelect) {
    doctorDashboardSelect.addEventListener(
        "change",
        loadDoctorAppointments
    );
}


// =====================================
// 17. COMPLETE APPOINTMENT
// =====================================

async function completeAppointment(id) {

    const confirmComplete = confirm(
        "Are you sure you want to mark this appointment as completed?"
    );

    if (!confirmComplete) return;

    try {
        const response = await fetch(
            `/api/appointments/${id}/complete`,
            { method: "PUT" }
        );

        const result = await response.json();

        alert(result.message);

        if (response.ok) {
            await loadDoctorAppointments();
            await loadAppointments();
        }

    } catch (error) {
        console.error("Completion error:", error);
        alert("Unable to complete appointment");
    }
}


// =====================================
// 18. PATIENT APPOINTMENT HISTORY
// =====================================

const historyPatient =
    document.getElementById("historyPatient");

const viewHistoryBtn =
    document.getElementById("viewHistoryBtn");

const appointmentHistoryTable =
    document.getElementById("appointmentHistoryTable");


// LOAD PATIENTS INTO HISTORY DROPDOWN

async function loadHistoryPatients() {

    if (!historyPatient) return;

    try {
        const response = await fetch("/api/patients");

        if (!response.ok) throw new Error("Unable to load patients");

        const patients = await response.json();

        historyPatient.innerHTML =
            '<option value="">Choose a Patient</option>';

        patients.forEach(patient => {
            const option = document.createElement("option");

            option.value = patient.patient_id;
            option.textContent = patient.name;

            historyPatient.appendChild(option);
        });

    } catch (error) {
        console.error("Error loading patients:", error);
    }
}

loadHistoryPatients();


// VIEW PATIENT APPOINTMENT HISTORY

if (viewHistoryBtn) {

    viewHistoryBtn.addEventListener("click", async () => {

        const patientId = historyPatient.value;

        if (!patientId) {
            alert("Please select a patient");
            return;
        }

        appointmentHistoryTable.innerHTML =
            '<tr><td colspan="6">Loading appointment history...</td></tr>';

        try {
            const response = await fetch(
                `/api/appointments/patient/${patientId}`
            );

            const appointments = await response.json();

            if (!response.ok) {
                throw new Error("Unable to fetch appointment history");
            }

            appointmentHistoryTable.replaceChildren();

            if (appointments.length === 0) {
                appointmentHistoryTable.innerHTML =
                    '<tr><td colspan="6">No appointment history found</td></tr>';
                return;
            }

            appointments.forEach(appointment => {

                const row = document.createElement("tr");

                addTableCell(row, appointment.appointment_id);
                addTableCell(row, appointment.doctor_name);
                addTableCell(row, displayDate(appointment.appointment_date));
                addTableCell(row, formatDatabaseTime(appointment.appointment_time));
                addTableCell(row, appointment.reason);
                addTableCell(row, appointment.status);

                appointmentHistoryTable.appendChild(row);

            });

        } catch (error) {
            console.error("History error:", error);

            appointmentHistoryTable.innerHTML =
                '<tr><td colspan="6">Unable to load appointment history</td></tr>';
        }
    });
}
