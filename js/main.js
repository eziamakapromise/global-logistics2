
/*
================================================
GLOBAL LOGISTICS
MAIN JAVASCRIPT
================================================
*/

// ==============================================
// 1. SAFE TEXT DISPLAY
// ==============================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// ==============================================
// 2. HOMEPAGE TRACKING SEARCH
// ==============================================

const trackingForm = document.getElementById("trackingForm");
const trackingInput = document.getElementById("trackingInput");
const formError = document.getElementById("formError");

if (trackingForm) {

    trackingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const trackingID = trackingInput.value.trim();

        if (!trackingID) {
            formError.textContent = "Please enter your tracking number.";
            return;
        }

        window.location.href =
            "tracking.html?id=" + encodeURIComponent(trackingID);

    });

    trackingInput.addEventListener("input", function() {
        formError.textContent = "";
    });

}


// ==============================================
// 3. TRACKING PAGE ELEMENTS
// ==============================================

const trackingNumber = document.getElementById("trackingNumber");

if (trackingNumber) {

    const params = new URLSearchParams(window.location.search);

    const trackingID = (params.get("id") || "").trim();

    const shipmentResults = document.getElementById("shipmentResults");
    const trackingError = document.getElementById("trackingError");


    // ==========================================
    // 4. SHIPMENT PROGRESS STAGES
    // ==========================================

    const stages = [
        "Shipment Registered",
        "Picked Up",
        "In Transit",
        "Customs Clearance",
        "Arrived at Destination",
        "Out for Delivery",
        "Delivered"
    ];


    // ==========================================
    // 5. IDENTIFY CURRENT SHIPMENT STAGE
    // ==========================================

    function getStageIndex(status) {

        const normalized = String(status || "")
            .toLowerCase()
            .trim();

        if (normalized === "pending") return -1;

        if (
            normalized === "registered" ||
            normalized === "shipment registered"
        ) return 0;

        if (normalized === "picked up") return 1;

        if (normalized === "in transit") return 2;

        if (
            normalized === "customs clearance" ||
            normalized === "arrived at customs" ||
            normalized === "arrived at customs - pending clearance" ||
            normalized === "arrived at customs – pending clearance"
        ) return 3;

        if (
            normalized === "arrived" ||
            normalized === "arrived at destination"
        ) return 4;

        if (normalized === "out for delivery") return 5;

        if (normalized === "delivered") return 6;

        return -1;
    }


    // ==============================================
    // 6. STATUS DESCRIPTIONS
    // ==============================================

    const statusMessages = {
        "Pending": "Your shipment is awaiting processing.",

        "Shipment Registered":
            "Your shipment has been registered.",

        "Picked Up":
            "Your shipment has been collected.",

        "In Transit":
            "Your shipment is on its way to the destination.",

        "Customs Clearance":
            "Your shipment has arrived at the destination country's customs facility and is awaiting inspection and clearance before onward delivery.",

        "Arrived at Customs – Pending Clearance":
            "Your shipment has arrived at the destination country's customs facility and is awaiting inspection and clearance before onward delivery.",

        "Arrived at Customs - Pending Clearance":
            "Your shipment has arrived at the destination country's customs facility and is awaiting inspection and clearance before onward delivery.",

        "Arrived at Destination":
            "Your shipment has arrived at its destination.",

        "Out for Delivery":
            "Your shipment is on its way to the receiver.",

        "Delivered":
            "Your shipment has been successfully delivered."
    };


    // ==========================================
    // 7. SHOW SHIPMENT NOT FOUND
    // ==========================================

    function showError() {

        trackingNumber.textContent = trackingID || "Not provided";

        trackingError.hidden = false;
        shipmentResults.hidden = true;

    }


    // ==========================================
    // 8. UPDATE SHIPMENT PROGRESS INDICATOR
    // ==========================================

    function updateProgress(shipment) {

        const currentStage = getStageIndex(shipment.status);

        const progressSteps = document.querySelectorAll(".progress-step");

        progressSteps.forEach(function(step, index) {

            step.classList.remove(
                "completed",
                "active",
                "pending"
            );

            const circle = step.querySelector(".progress-circle");
            const dateElement = step.querySelector("small");

            if (index < currentStage) {

                step.classList.add("completed");

                circle.textContent = "✓";

            } else if (index === currentStage) {

                step.classList.add("active");

                circle.textContent =
                    index === 2 ? "✈" :
                    index === 3 ? "⚠" :
                    index === 5 ? "🚚" :
                    index === 6 ? "✓" : "●";

            } else {

                step.classList.add("pending");

            }


            // Find matching activity date

            const matchingActivity = (shipment.activities || []).find(
                activity => getStageIndex(activity.status) === index
            );

            dateElement.textContent = matchingActivity
                ? activityDateText(matchingActivity)
                : index === currentStage
                    ? "Current"
                    : "Pending";

        });


        // Update progress line

        const progressFill = document.getElementById("progressLineFill");

        if (progressFill) {

            progressFill.style.width =
                currentStage < 0
                    ? "0%"
                    : (currentStage / 6 * 100) + "%";

        }

    }


    // ==========================================
    // 9. ACTIVITY DATE DISPLAY
    // ==========================================

    function activityDateText(activity) {
        return activity.date || "Updated";
    }


    // ==========================================
    // 10. DISPLAY SHIPMENT ACTIVITIES
    // ==========================================

    function displayActivities(shipment) {

        const timeline = document.getElementById("activityTimeline");

        timeline.replaceChildren();

        const activities = shipment.activities || [];

        activities.forEach(function(activity, index) {

            const isLatest = index === activities.length - 1;

            const isCustoms =
                getStageIndex(activity.status) === 3;

            const activityElement = document.createElement("div");

            activityElement.className = "premium-activity";

            if (isLatest) {
                activityElement.classList.add("latest");
            } else {
                activityElement.classList.add("completed");
            }

            if (isCustoms) {
                activityElement.classList.add("customs-status");
            }

            const dot = document.createElement("div");

            dot.className = "premium-activity-dot";

            dot.textContent =
                isCustoms ? "⚠" :
                isLatest ? "✈" : "✓";


            const content = document.createElement("div");

            content.className = "premium-activity-content";


            const heading = document.createElement("h3");

            heading.textContent = activity.status;
if (activity.status.toLowerCase().includes("suspended")) {
    activityElement.classList.add("suspended-status");
}

            const meta = document.createElement("div");

            meta.className = "premium-activity-meta";


            const date = document.createElement("span");

            date.textContent =
                "▣ " + activity.date + ", " + activity.time;


            const location = document.createElement("span");

            location.textContent =
                "📍 " + activity.location;


            const description = document.createElement("p");

            description.textContent = activity.description;


            meta.append(date, location);

            content.append(heading, meta, description);

            activityElement.append(dot, content);

            timeline.appendChild(activityElement);

        });

    }


    // ==========================================
    // 11. DISPLAY SHIPMENT INFORMATION
    // ==========================================

    function showShipment(shipment) {

        trackingError.hidden = true;

        shipmentResults.hidden = false;


        // Shipment heading

        trackingNumber.textContent = shipment.trackingID;


        // Current status

        const status = shipment.status;
        const isSuspended = status.toLowerCase().includes("suspended");

document.getElementById("currentStatus").classList.toggle("suspended-status", isSuspended);

document.getElementById("infoStatus").classList.toggle("suspended-status", isSuspended);

document.getElementById("estimatedDeliveryBanner").classList.toggle("suspended-text", isSuspended);

        const currentStatusElement =
            document.getElementById("currentStatus");

        const infoStatusElement =
            document.getElementById("infoStatus");

        currentStatusElement.textContent = status;

        infoStatusElement.textContent = status;

        document.getElementById("statusMessage").textContent =
            statusMessages[status] ||
            "Your shipment status has been updated.";


        // Apply red customs status styling

        const isCustoms =
            getStageIndex(status) === 3;

        currentStatusElement.classList.toggle(
            "customs-status",
            isCustoms
        );

        if (status.toLowerCase().includes("suspended")) {
    currentStatusElement.classList.add("suspended-status");
} else {
    currentStatusElement.classList.remove("suspended-status");
}

        infoStatusElement.classList.toggle(
            "customs-status",
            isCustoms
        );


        // Shipment details

        document.getElementById("infoTrackingID").textContent =
            shipment.trackingID;

        document.getElementById("senderName").textContent =
            shipment.sender;

        document.getElementById("receiverName").textContent =
            shipment.receiver;

        document.getElementById("origin").textContent =
            shipment.origin;

        document.getElementById("destination").textContent =
            shipment.destination;

        document.getElementById("shipmentType").textContent =
            shipment.shipmentType || "Standard Shipment";


        // ESTIMATED DELIVERY

        document.getElementById("estimatedDeliveryBanner").textContent =
            shipment.estimatedDelivery || "To be confirmed";


        // Update progress

        updateProgress(shipment);


        // Display activities

        displayActivities(shipment);

    }


    // ==========================================
    // 12. FIND SHIPMENT USING TRACKING ID
    // ==========================================

    if (
        trackingID &&
        typeof shipments !== "undefined" &&
        shipments[trackingID]
    ) {

        showShipment(shipments[trackingID]);

    } else {

        showError();

    }

}
