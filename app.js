// Mock patient database
const patients = [
    { firstName: "John", lastName: "Smith", dob: "1985-03-15", status: "out" },
    { firstName: "Sarah", lastName: "Johnson", dob: "1990-07-22", status: "out" },
    { firstName: "Michael", lastName: "Williams", dob: "1978-11-08", status: "out" },
    { firstName: "Emily", lastName: "Brown", dob: "1995-05-30", status: "out" },
    { firstName: "David", lastName: "Jones", dob: "1982-09-12", status: "out" },
    { firstName: "Jennifer", lastName: "Davis", dob: "1988-01-25", status: "out" },
    { firstName: "Robert", lastName: "Miller", dob: "1975-12-03", status: "out" },
    { firstName: "Lisa", lastName: "Wilson", dob: "1992-06-18", status: "out" }
];

// Load patient status from localStorage
function loadPatientStatus() {
    const saved = localStorage.getItem('patientStatus');
    if (saved) {
        const savedStatus = JSON.parse(saved);
        patients.forEach(patient => {
            const savedPatient = savedStatus.find(p => 
                p.firstName === patient.firstName && 
                p.lastName === patient.lastName && 
                p.dob === patient.dob
            );
            if (savedPatient) {
                patient.status = savedPatient.status;
            }
        });
    }
}

// Save patient status to localStorage
function savePatientStatus() {
    localStorage.setItem('patientStatus', JSON.stringify(patients));
}

// Initialize on page load
loadPatientStatus();

let currentAction = 'checkin';

// Show landing screen
function showLanding() {
    hideAllScreens();
    document.getElementById('landing-screen').classList.add('active');
    document.getElementById('patient-form').reset();
}

// Show form screen
function showForm(action) {
    currentAction = action || currentAction;
    hideAllScreens();
    document.getElementById('form-screen').classList.add('active');
    
    const title = currentAction === 'checkin' ? 'Check In' : 'Check Out';
    document.getElementById('form-title').textContent = title;
}

// Hide all screens
function hideAllScreens() {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => screen.classList.remove('active'));
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

// Get current timestamp
function getCurrentTimestamp() {
    const now = new Date();
    return now.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Find patient by credentials
function findPatient(firstName, lastName, dob) {
    return patients.find(p => 
        p.firstName.toLowerCase() === firstName.toLowerCase() &&
        p.lastName.toLowerCase() === lastName.toLowerCase() &&
        p.dob === dob
    );
}

// Show success screen
function showSuccess(patient) {
    hideAllScreens();
    document.getElementById('success-screen').classList.add('active');
    
    const action = currentAction === 'checkin' ? 'Checked In' : 'Checked Out';
    const actionPast = currentAction === 'checkin' ? 'checked in' : 'checked out';
    
    document.getElementById('success-title').textContent = `Successfully ${action}!`;
    document.getElementById('success-details').textContent = 
        `${patient.firstName} ${patient.lastName}, you have been ${actionPast}.`;
    document.getElementById('timestamp').textContent = getCurrentTimestamp();
}

// Show error screen
function showError(message) {
    hideAllScreens();
    document.getElementById('error-screen').classList.add('active');
    document.getElementById('error-details').textContent = message;
}

// Handle form submission
document.getElementById('patient-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('first-name').value.trim();
    const lastName = document.getElementById('last-name').value.trim();
    const dob = document.getElementById('dob').value;
    
    // Validate inputs
    if (!firstName || !lastName || !dob) {
        showError('Please fill in all fields.');
        return;
    }
    
    // Find patient
    const patient = findPatient(firstName, lastName, dob);
    
    if (!patient) {
        showError('Patient not found. Please verify your name and date of birth are correct.');
        return;
    }
    
    // Check current status
    if (currentAction === 'checkin' && patient.status === 'in') {
        showError(`${firstName} ${lastName}, you are already checked in.`);
        return;
    }
    
    if (currentAction === 'checkout' && patient.status === 'out') {
        showError(`${firstName} ${lastName}, you are not currently checked in.`);
        return;
    }
    
    // Update patient status
    patient.status = currentAction === 'checkin' ? 'in' : 'out';
    savePatientStatus();
    
    // Show success
    showSuccess(patient);
});

// Set max date for DOB (must be in the past)
document.getElementById('dob').setAttribute('max', new Date().toISOString().split('T')[0]);
