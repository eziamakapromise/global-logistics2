
/*
GLOBAL LOGISTICS - SHIPMENT RECORDS
*/

const shipments = {

    "GLX-2026-83921": {
        "trackingID": "GLX-2026-83921",
        "sender": "John Smith",
        "receiver": "Michael Brown",
        "origin": "Lagos, Nigeria",
        "destination": "London, United Kingdom",
        "shipmentType": "International Cargo",
        "status": "In Transit",
        "estimatedDelivery": "December 05, 2026",
        "activities": [
            {
                "date": "November 20, 2026",
                "time": "09:30 AM",
                "location": "Lagos, Nigeria",
                "status": "Shipment Registered",
                "description": "Shipment information has been received and registered."
            },
            {
                "date": "November 21, 2026",
                "time": "02:15 PM",
                "location": "Lagos, Nigeria",
                "status": "Picked Up",
                "description": "The shipment has been picked up from the sender."
            },
            {
                "date": "November 22, 2026",
                "time": "11:45 AM",
                "location": "Lagos International Airport",
                "status": "In Transit",
                "description": "Shipment has departed the facility and is on its way to the destination."
            }
        ]
    },

    "GLX-2026-48217": {
        "trackingID": "GLX-2026-48217",
        "sender": "TOP-Andy",
        "receiver": "Alexander Murphy",
        "origin": "China",
        "destination": "7 Pendleton Green, L26 1UX, United Kingdom",
        "shipmentType": "International Cargo",
        "status": "Shipment Suspended at Customs – Pending Clearance",
        "estimatedDelivery": "Suspended",
        "activities": [
            {
                "date": "November 30, 2026",
                "time": "09:00 AM",
                "location": "China",
                "status": "In Transit",
                "description": "The shipment has departed the origin facility in China and is now in transit to the United Kingdom."
            },
            {
                "date": "December 10, 2026",
                "time": "01:00 PM",
                "location": "United Kingdom Customs Facility",
                "status": "Shipment Suspended at Customs – Pending Clearance",
                "description": "Your shipment has arrived at the destination country's customs facility but has been placed on hold pending customs inspection and clearance. Please contact the appropriate customs authority or shipping agent for information on the required clearance procedures before onward delivery."
            }
        ]
    }

};
