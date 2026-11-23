
/*
================================================
GLOBAL LOGISTICS - ADMIN DASHBOARD
================================================

Prototype credentials:
Username: admin
Password: Promise123

Changes are held in browser memory until exported.
================================================
*/


// ==============================================
// 1. LOGIN SYSTEM
// ==============================================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Promise123";

const loginScreen = document.getElementById("loginScreen");
const adminDashboard = document.getElementById("adminDashboard");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {

        loginScreen.hidden = true;
        adminDashboard.hidden = false;

        renderDashboard();

    } else {

        loginError.textContent = "Incorrect username or password.";

    }

});


// ==============================================
// 2. LOGOUT
// ==============================================

document.getElementById("logoutButton").addEventListener("click", function() {

    adminDashboard.hidden = true;
    loginScreen.hidden = false;

    loginForm.reset();

});


// ==============================================
// 3. LOAD EXISTING SHIPMENTS
// ==============================================

let workingShipments = {};

if (typeof shipments !== "undefined") {

    workingShipments = JSON.parse(JSON.stringify(shipments));

}

let activityRecords = [];
let editingID = null;


// ==============================================
// 4. NAVIGATION
// ==============================================

const sections = [
    "overview",
    "create",
    "manage",
    "export"
];

const sectionTitles = {
    overview: "Dashboard Overview",
    create: "Shipment Management",
    manage: "Manage Shipments",
    export: "Export Shipment Data"
};

function openSection(section) {

    sections.forEach(function(name) {

        document.getElementById("section-" + name).hidden =
            name !== section;

    });

    document.querySelectorAll(".admin-nav-item").forEach(function(button) {

        button.classList.toggle(
            "active",
            button.dataset.section === section
        );

    });

    document.getElementById("pageTitle").textContent =
        sectionTitles[section];

    if (section === "overview" || section === "manage") {
        renderDashboard();
    }

}

document.querySelectorAll(".admin-nav-item").forEach(function(button) {

    button.addEventListener("click", function() {
        openSection(button.dataset.section);
    });

});

document.querySelectorAll("[data-open]").forEach(function(button) {

    button.addEventListener("click", function() {
        openSection(button.dataset.open);
    });

});


// ==============================================
// 5. DASHBOARD STATISTICS
// ==============================================

function renderDashboard() {

    const records = Object.values(workingShipments);

    const total = records.length;

    const transit = records.filter(function(item) {
        return ["In Transit", "Customs Clearance", "Arrived at Destination"]
            .includes(item.status);
    }).length;

    const delivered = records.filter(function(item) {
        return item.status === "Delivered";
    }).length;

    const pending = records.filter(function(item) {
        return item.status === "Pending" ||
            item.status === "Shipment Registered";
    }).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("transitCount").textContent = transit;
    document.getElementById("deliveredCount").textContent = delivered;
    document.getElementById("pendingCount").textContent = pending;

    renderRecentShipments();
    renderAllShipments();

}


// ==============================================
// 6. STATUS BADGES
// ==============================================

function statusBadge(status) {

    let className = "";

    if (status === "Delivered") {
        className = "delivered";
    } else if (
        status === "Pending" ||
        status === "Shipment Registered"
    ) {
        className = "pending";
    }

    return `<span class="admin-status-pill ${className}">
        ${escapeHTML(status)}
    </span>`;

}


// ==============================================
// 7. RECENT SHIPMENTS
// ==============================================

function renderRecentShipments() {

    const table = document.getElementById("recentShipments");

    table.replaceChildren();

    const records = Object.values(workingShipments).slice(-5).reverse();

    records.forEach(function(shipment) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(shipment.trackingID)}</td>
            <td>${escapeHTML(shipment.receiver)}</td>
            <td>${escapeHTML(shipment.destination)}</td>
            <td>${statusBadge(shipment.status)}</td>
        `;

        table.appendChild(row);

    });

}


// ==============================================
// 8. ALL SHIPMENTS TABLE
// ==============================================

function renderAllShipments() {

    const table = document.getElementById("allShipments");

    const emptyMessage = document.getElementById("emptyShipments");

    table.replaceChildren();

    const records = Object.values(workingShipments);

    emptyMessage.hidden = records.length !== 0;

    records.forEach(function(shipment) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(shipment.trackingID)}</td>
            <td>${escapeHTML(shipment.sender)}</td>
            <td>${escapeHTML(shipment.receiver)}</td>
            <td>${escapeHTML(shipment.destination)}</td>
            <td>${statusBadge(shipment.status)}</td>
            <td>
                <button class="admin-edit-button"
                    data-edit="${escapeHTML(shipment.trackingID)}">
                    Edit
                </button>
            </td>
        `;

        table.appendChild(row);

    });

    table.querySelectorAll("[data-edit]").forEach(function(button) {

        button.addEventListener("click", function() {

            editShipment(button.dataset.edit);

        });

    });

}


// ==============================================
// 9. GENERATE TRACKING ID
// ==============================================

document.getElementById("generateID").addEventListener("click", function() {

    let newID;

    do {

        const randomNumber = Math.floor(10000 + Math.random() * 90000);

        newID = `GLX-${new Date().getFullYear()}-${randomNumber}`;

    } while (workingShipments[newID]);

    document.getElementById("shipmentID").value = newID;

});


// ==============================================
// 10. ACTIVITY DATE FORMAT
// ==============================================

function formatActivityDate(value) {

    if (!value) return "";

    const date = new Date(value + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        month: "long",
        day: "2-digit",
        year: "numeric"
    });

}


function formatActivityTime(value) {

    if (!value) return "";

    const [hour, minute] = value.split(":");

    let h = Number(hour);

    const suffix = h >= 12 ? "PM" : "AM";

    h = h % 12 || 12;

    return `${String(h).padStart(2, "0")}:${minute} ${suffix}`;

}


// ==============================================
// 11. RENDER ACTIVITY LIST
// ==============================================

function renderActivities() {

    const list = document.getElementById("activityList");

    list.replaceChildren();

    activityRecords.forEach(function(activity, index) {

        const item = document.createElement("div");

        item.className = "admin-activity-entry";

        const details = document.createElement("div");

        const heading = document.createElement("strong");

        heading.textContent = activity.status;

        const description = document.createElement("small");

        description.textContent =
            `${activity.date} • ${activity.time} • ${activity.location}`;

        details.append(heading, description);

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.className = "admin-remove-activity";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", function() {

            activityRecords.splice(index, 1);

            renderActivities();

        });

        item.append(details, removeButton);

        list.appendChild(item);

    });

}


// ==============================================
// 12. ADD SHIPMENT ACTIVITY
// ==============================================

document.getElementById("addActivity").addEventListener("click", function() {

    const status = document.getElementById("activityStatus").value;

    const date = document.getElementById("activityDate").value;

    const time = document.getElementById("activityTime").value;

    const location = document.getElementById("activityLocation").value.trim();

    const description = document.getElementById("activityDescription").value.trim();

    if (!date || !time || !location || !description) {

        alert("Please complete all activity fields.");

        return;

    }

    activityRecords.push({

        date: formatActivityDate(date),

        time: formatActivityTime(time),

        location: location,

        status: status,

        description: description

    });

    renderActivities();

    document.getElementById("activityLocation").value = "";
    document.getElementById("activityDescription").value = "";

});


// ==============================================
// 13. RESET FORM
// ==============================================

function resetShipmentForm() {

    document.getElementById("shipmentForm").reset();

    activityRecords = [];

    editingID = null;

    document.getElementById("formHeading").textContent =
        "Create New Shipment";

    document.getElementById("saveMessage").textContent = "";

    renderActivities();

}

document.getElementById("resetForm").addEventListener("click", function() {

    resetShipmentForm();

});


// ==============================================
// 14. EDIT EXISTING SHIPMENT
// ==============================================

function editShipment(id) {

    const shipment = workingShipments[id];

    if (!shipment) return;

    editingID = id;

    document.getElementById("formHeading").textContent =
        "Edit Shipment: " + id;

    document.getElementById("shipmentID").value = shipment.trackingID;

    document.getElementById("shipmentType").value =
        shipment.shipmentType || "Standard Shipment";

    document.getElementById("sender").value = shipment.sender;

    document.getElementById("receiver").value = shipment.receiver;

    document.getElementById("origin").value = shipment.origin;

    document.getElementById("destination").value = shipment.destination;

    document.getElementById("shipmentStatus").value = shipment.status;

    // Convert displayed date into an input date

    if (shipment.estimatedDelivery) {

        const parsedDate = new Date(shipment.estimatedDelivery);

        if (!Number.isNaN(parsedDate.getTime())) {

            document.getElementById("deliveryDate").value =
                parsedDate.toISOString().slice(0, 10);

        } else {

            document.getElementById("deliveryDate").value = "";

        }

    }

    activityRecords = JSON.parse(
        JSON.stringify(shipment.activities || [])
    );

    renderActivities();

    document.getElementById("saveMessage").textContent = "";

    openSection("create");

}


// ==============================================
// 15. SAVE NEW OR UPDATED SHIPMENT
// ==============================================

document.getElementById("shipmentForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const id = document.getElementById("shipmentID").value.trim();

    const previousID = editingID;

    if (!id) {
        alert("Please enter a tracking ID.");
        return;
    }

    if (id !== previousID && workingShipments[id]) {

        alert("This tracking ID already exists. Please use another ID.");

        return;

    }

    const deliveryDate = document.getElementById("deliveryDate").value;

    const shipment = {

        trackingID: id,

        sender: document.getElementById("sender").value.trim(),

        receiver: document.getElementById("receiver").value.trim(),

        origin: document.getElementById("origin").value.trim(),

        destination: document.getElementById("destination").value.trim(),

        shipmentType: document.getElementById("shipmentType").value,

        status: document.getElementById("shipmentStatus").value,

        estimatedDelivery: deliveryDate
            ? formatActivityDate(deliveryDate)
            : "To be confirmed",

        activities: activityRecords

    };

    if (previousID && previousID !== id) {
        delete workingShipments[previousID];
    }

    workingShipments[id] = shipment;

    resetShipmentForm();

    renderDashboard();

    document.getElementById("saveMessage").textContent =
        "Shipment saved successfully in this dashboard session. Remember to export your changes.";

    openSection("create");

});


// ==============================================
// 16. GENERATE UPDATED SHIPMENTS.JS
// ==============================================

document.getElementById("generateExport").addEventListener("click", function() {

    const output = document.getElementById("exportOutput");

    const fileContent =
`/*
GLOBAL LOGISTICS - SHIPMENT RECORDS
Generated from the Admin Dashboard.
*/

const shipments = ${JSON.stringify(workingShipments, null, 4)};
`;

    output.value = fileContent;

    document.getElementById("exportMessage").textContent =
        "Updated JavaScript generated. Copy it and replace the contents of js/shipments.js.";

});


// ==============================================
// 17. COPY EXPORT CODE
// ==============================================

document.getElementById("copyExport").addEventListener("click", async function() {

    const output = document.getElementById("exportOutput");

    if (!output.value) {

        alert("Please generate the JavaScript file first.");

        return;

    }

    try {

        await navigator.clipboard.writeText(output.value);

        document.getElementById("exportMessage").textContent =
            "JavaScript code copied successfully.";

    } catch (error) {

        output.select();

        document.getElementById("exportMessage").textContent =
            "Select and copy the code manually using Command + C.";

    }

});


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}
