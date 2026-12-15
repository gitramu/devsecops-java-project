
const API_URL = "/api/employees";

document.addEventListener("DOMContentLoaded", function () {
    // Connect Add and Save buttons without inline JavaScript.
    document.getElementById("addEmployeeButton")
        .addEventListener("click", openAddModal);

    document.getElementById("saveEmployeeButton")
        .addEventListener("click", saveEmployee);

    loadEmployees();
});

// GET: Load all employees
async function loadEmployees() {
    const tableBody = document.getElementById("employeeTableBody");

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load employees");
        }

        const employees = await response.json();

        tableBody.innerHTML = "";

        if (employees.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center">
                        No employees found
                    </td>
                </tr>
            `;
            return;
        }

        employees.forEach((employee, index) => {
            const row = document.createElement("tr");

            const values = [
                index + 1,
                employee.id,
                employee.firstName,
                employee.lastName,
                employee.email,
                employee.department,
                employee.designation
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            const actions = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "btn btn-warning btn-sm me-2";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => editEmployee(employee.id));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "btn btn-danger btn-sm";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteEmployee(employee.id));

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);
            row.appendChild(actions);

            tableBody.appendChild(row);
        });

    } catch (error) {
        showMessage("Unable to connect to backend. Check Spring Boot.", "danger");

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger">
                    Failed to load employees
                </td>
            </tr>
        `;

        console.error(error);
    }
}

// Open empty form for adding employee
function openAddModal() {
    document.getElementById("employeeForm").reset();
    document.getElementById("employeeId").value = "";
    document.getElementById("modalTitle").textContent = "Add Employee";
}

// POST: Add employee or PUT: Update employee
async function saveEmployee() {
    const form = document.getElementById("employeeForm");

    if (!form.reportValidity()) {
        return;
    }

    const id = document.getElementById("employeeId").value;

    const employee = {
        firstName: document.getElementById("firstName").value.trim(),
        lastName: document.getElementById("lastName").value.trim(),
        email: document.getElementById("email").value.trim(),
        department: document.getElementById("department").value.trim(),
        designation: document.getElementById("designation").value.trim()
    };

    const method = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(employee)
        });

        if (!response.ok) {
            throw new Error("Unable to save employee. HTTP " + response.status);
        }

        showMessage(
            id ? "Employee updated successfully!" : "Employee added successfully!",
            "success"
        );

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("employeeModal")
        ).hide();

        await loadEmployees();

    } catch (error) {
        showMessage("Failed to save employee.", "danger");
        console.error(error);
    }
}

// GET by ID: Load employee details into form
async function editEmployee(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Employee not found");
        }

        const employee = await response.json();

        document.getElementById("employeeId").value = employee.id;
        document.getElementById("firstName").value = employee.firstName;
        document.getElementById("lastName").value = employee.lastName;
        document.getElementById("email").value = employee.email;
        document.getElementById("department").value = employee.department;
        document.getElementById("designation").value = employee.designation;

        document.getElementById("modalTitle").textContent = "Edit Employee";

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("employeeModal")
        ).show();

    } catch (error) {
        showMessage("Unable to load employee details.", "danger");
        console.error(error);
    }
}

// DELETE: Remove employee
async function deleteEmployee(id) {
    if (!confirm("Are you sure you want to delete this employee?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete employee");
        }

        showMessage("Employee deleted successfully!", "success");
        await loadEmployees();

    } catch (error) {
        showMessage("Failed to delete employee.", "danger");
        console.error(error);
    }
}

// Display success and error messages
function showMessage(message, type) {
    const messageBox = document.getElementById("message");

    messageBox.innerHTML = "";

    const alert = document.createElement("div");
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    messageBox.appendChild(alert);
}

// Export functions for Jest unit testing.
// This block does not run in the normal browser environment.
if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        loadEmployees,
        openAddModal,
        saveEmployee,
        editEmployee,
        deleteEmployee,
        showMessage
    };
}
