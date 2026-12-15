
/**
 * Employee Management System - Frontend Unit Tests
 * Uses Jest and jsdom to test the real app.js module.
 */

const {
    loadEmployees,
    openAddModal,
    saveEmployee,
    editEmployee,
    deleteEmployee,
    showMessage
} = require("../frontend/js/app.js");

const sampleEmployees = [
    {
        id: 1,
        firstName: "John",
        lastName: "Smith",
        email: "john@example.com",
        department: "IT",
        designation: "Developer"
    }
];

function createEmployeeForm() {
    document.body.innerHTML = `
        <button id="addEmployeeButton"></button>
        <button id="saveEmployeeButton"></button>

        <table>
            <tbody id="employeeTableBody"></tbody>
        </table>

        <form id="employeeForm">
            <input id="employeeId" value="">
            <input id="firstName" value="">
            <input id="lastName" value="">
            <input id="email" value="">
            <input id="department" value="">
            <input id="designation" value="">
        </form>

        <div id="modalTitle"></div>
        <div id="message"></div>
        <div id="employeeModal"></div>
    `;

    document.getElementById("employeeForm").reportValidity =
        jest.fn(() => true);

    global.bootstrap = {
        Modal: {
            getOrCreateInstance: jest.fn(() => ({
                show: jest.fn(),
                hide: jest.fn()
            }))
        }
    };
}

function mockResponse(data, ok = true, status = 200) {
    return {
        ok,
        status,
        json: jest.fn().mockResolvedValue(data)
    };
}

beforeEach(() => {
    createEmployeeForm();

    global.fetch = jest.fn();
    global.confirm = jest.fn().mockReturnValue(true);
});

afterEach(() => {
    jest.clearAllMocks();
    delete global.bootstrap;
});

describe("Application initialization", () => {
    test("registers Add and Save button event handlers", () => {
        const addButton = document.getElementById("addEmployeeButton");
        const saveButton = document.getElementById("saveEmployeeButton");

        const addSpy = jest.spyOn(addButton, "addEventListener");
        const saveSpy = jest.spyOn(saveButton, "addEventListener");

        document.dispatchEvent(new Event("DOMContentLoaded"));

        expect(addSpy).toHaveBeenCalledWith(
            "click",
            expect.any(Function)
        );

        expect(saveSpy).toHaveBeenCalledWith(
            "click",
            expect.any(Function)
        );
    });
});

describe("loadEmployees", () => {
    test("loads and displays employees", async () => {
        global.fetch.mockResolvedValue(mockResponse(sampleEmployees));

        await loadEmployees();

        const tableBody = document.getElementById("employeeTableBody");

        expect(global.fetch).toHaveBeenCalledWith("/api/employees");
        expect(tableBody.textContent).toContain("John");
        expect(tableBody.textContent).toContain("Smith");
        expect(tableBody.textContent).toContain("john@example.com");
        expect(tableBody.textContent).toContain("Developer");
    });

    test("displays a message when no employees exist", async () => {
        global.fetch.mockResolvedValue(mockResponse([]));

        await loadEmployees();

        expect(
            document.getElementById("employeeTableBody").textContent
        ).toContain("No employees found");
    });

    test("displays an error when API request fails", async () => {
        global.fetch.mockResolvedValue(mockResponse({}, false, 500));

        await loadEmployees();

        expect(
            document.getElementById("employeeTableBody").textContent
        ).toContain("Failed to load employees");

        expect(
            document.getElementById("message").textContent
        ).toContain("Unable to connect to backend");
    });

    test("displays an error when network request rejects", async () => {
        global.fetch.mockRejectedValue(new Error("Network error"));

        await loadEmployees();

        expect(
            document.getElementById("message").textContent
        ).toContain("Unable to connect to backend");
    });

    test("creates Edit and Delete buttons for employees", async () => {
        global.fetch.mockResolvedValue(mockResponse(sampleEmployees));

        await loadEmployees();

        const buttons = document.querySelectorAll(
            "#employeeTableBody button"
        );

        expect(buttons).toHaveLength(2);
        expect(buttons[0].textContent).toBe("Edit");
        expect(buttons[1].textContent).toBe("Delete");
    });

    test("displays empty text for missing employee fields", async () => {
        global.fetch.mockResolvedValue(
            mockResponse([{ id: 2, firstName: null }])
        );

        await loadEmployees();

        expect(
            document.getElementById("employeeTableBody").textContent
        ).toContain("2");
    });
});

describe("openAddModal", () => {
    test("resets the form and prepares Add Employee modal", () => {
        document.getElementById("firstName").value = "Old Name";
        document.getElementById("employeeId").value = "10";

        openAddModal();

        expect(document.getElementById("firstName").value).toBe("");
        expect(document.getElementById("employeeId").value).toBe("");
        expect(document.getElementById("modalTitle").textContent)
            .toBe("Add Employee");
    });
});

describe("saveEmployee", () => {
    test("does not save when form validation fails", async () => {
        document.getElementById("employeeForm").reportValidity =
            jest.fn(() => false);

        await saveEmployee();

        expect(global.fetch).not.toHaveBeenCalled();
    });

    test("adds a new employee successfully", async () => {
        document.getElementById("firstName").value = "Jane";
        document.getElementById("lastName").value = "Doe";
        document.getElementById("email").value = "jane@example.com";
        document.getElementById("department").value = "HR";
        document.getElementById("designation").value = "Manager";

        global.fetch
            .mockResolvedValueOnce(mockResponse({ id: 2 }))
            .mockResolvedValueOnce(mockResponse(sampleEmployees));

        await saveEmployee();

        expect(global.fetch).toHaveBeenNthCalledWith(
            1,
            "/api/employees",
            expect.objectContaining({
                method: "POST"
            })
        );

        const sentEmployee = JSON.parse(
            global.fetch.mock.calls[0][1].body
        );

        expect(sentEmployee.firstName).toBe("Jane");

        expect(
            document.getElementById("message").textContent
        ).toContain("Employee added successfully");
    });

    test("updates an existing employee successfully", async () => {
        document.getElementById("employeeId").value = "1";
        document.getElementById("firstName").value = "John Updated";
        document.getElementById("lastName").value = "Smith";
        document.getElementById("email").value = "john@example.com";
        document.getElementById("department").value = "IT";
        document.getElementById("designation").value = "Senior Developer";

        global.fetch
            .mockResolvedValueOnce(mockResponse({}))
            .mockResolvedValueOnce(mockResponse(sampleEmployees));

        await saveEmployee();

        expect(global.fetch).toHaveBeenNthCalledWith(
            1,
            "/api/employees/1",
            expect.objectContaining({
                method: "PUT"
            })
        );

        expect(
            document.getElementById("message").textContent
        ).toContain("Employee updated successfully");
    });

    test("displays an error when saving fails", async () => {
        global.fetch.mockResolvedValue(mockResponse({}, false, 500));

        await saveEmployee();

        expect(
            document.getElementById("message").textContent
        ).toContain("Failed to save employee");
    });

    test("trims employee field values before saving", async () => {
        document.getElementById("firstName").value = " Jane ";
        document.getElementById("lastName").value = " Doe ";
        document.getElementById("email").value = " jane@example.com ";
        document.getElementById("department").value = " HR ";
        document.getElementById("designation").value = " Manager ";

        global.fetch
            .mockResolvedValueOnce(mockResponse({}))
            .mockResolvedValueOnce(mockResponse(sampleEmployees));

        await saveEmployee();

        const sentEmployee = JSON.parse(
            global.fetch.mock.calls[0][1].body
        );

        expect(sentEmployee.firstName).toBe("Jane");
        expect(sentEmployee.email).toBe("jane@example.com");
    });
});

describe("editEmployee", () => {
    test("loads employee details into the form", async () => {
        global.fetch.mockResolvedValue(mockResponse(sampleEmployees[0]));

        await editEmployee(1);

        expect(global.fetch).toHaveBeenCalledWith("/api/employees/1");
        expect(document.getElementById("employeeId").value).toBe("1");
        expect(document.getElementById("firstName").value).toBe("John");
        expect(document.getElementById("lastName").value).toBe("Smith");
        expect(document.getElementById("modalTitle").textContent)
            .toBe("Edit Employee");

        expect(bootstrap.Modal.getOrCreateInstance).toHaveBeenCalled();
    });

    test("displays an error when employee cannot be loaded", async () => {
        global.fetch.mockResolvedValue(mockResponse({}, false, 404));

        await editEmployee(999);

        expect(
            document.getElementById("message").textContent
        ).toContain("Unable to load employee details");
    });

    test("displays an error when network request rejects", async () => {
        global.fetch.mockRejectedValue(new Error("Network error"));

        await editEmployee(1);

        expect(
            document.getElementById("message").textContent
        ).toContain("Unable to load employee details");
    });
});

describe("deleteEmployee", () => {
    test("does not delete when user cancels confirmation", async () => {
        global.confirm.mockReturnValue(false);

        await deleteEmployee(1);

        expect(global.fetch).not.toHaveBeenCalled();
    });

    test("deletes employee successfully", async () => {
        global.fetch
            .mockResolvedValueOnce(mockResponse({}))
            .mockResolvedValueOnce(mockResponse([]));

        await deleteEmployee(1);

        expect(global.fetch).toHaveBeenNthCalledWith(
            1,
            "/api/employees/1",
            { method: "DELETE" }
        );

        expect(
            document.getElementById("message").textContent
        ).toContain("Employee deleted successfully");
    });

    test("displays an error when deletion fails", async () => {
        global.fetch.mockResolvedValue(mockResponse({}, false, 500));

        await deleteEmployee(1);

        expect(
            document.getElementById("message").textContent
        ).toContain("Failed to delete employee");
    });

    test("displays an error when network request rejects", async () => {
        global.fetch.mockRejectedValue(new Error("Network error"));

        await deleteEmployee(1);

        expect(
            document.getElementById("message").textContent
        ).toContain("Failed to delete employee");
    });
});

describe("showMessage", () => {
    test("displays a success message", () => {
        showMessage("Operation successful", "success");

        const messageBox = document.getElementById("message");

        expect(messageBox.textContent).toBe("Operation successful");
        expect(messageBox.firstChild.className).toBe("alert alert-success");
    });

    test("displays an error message", () => {
        showMessage("Something went wrong", "danger");

        const messageBox = document.getElementById("message");

        expect(messageBox.textContent).toBe("Something went wrong");
        expect(messageBox.firstChild.className).toBe("alert alert-danger");
    });
});
