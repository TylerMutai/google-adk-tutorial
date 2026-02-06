
## Models/Entities

Models/Entities represent the core data structures and business logic of the system.

### Vehicle

Represents a single vehicle in the inventory.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `make_id`: Foreign key to the Make entity (string).
    -   `model_id`: Foreign key to the Model entity (string).
    -   `year`: Manufacturing year (integer).
    -   `engine_cc`: Engine capacity in cubic centimeters (integer, optional).
    -   `fuel_type`: Type of fuel (e.g., Petrol, Diesel, Electric) (string).
    -   `drive_train`: Drive train configuration (e.g., 2WD, 4WD) (string, optional).
    -   `color_id`: Foreign key to the Color entity (string).
    -   `mileage`: Current mileage (integer).
    -   `price`: Selling price (decimal).
    -   `supplier_id`: ID of the supplier (string).
    -   `status`: Current status (e.g., "available", "reserved", "sold", "ready for import", "import on order", "in transit") (string).
    -   `features_ids`: List of foreign keys to the Feature entity (list of strings).
    -   `body_type_id`: Foreign key to the BodyType entity (string).
    -   `is_draft`: Boolean indicating if the vehicle is a pending draft (boolean).
    -   `uploaded_by_user_id`: ID of the user who uploaded the draft (string, optional).
    -   `created_at`: Date and time the user was created (datetime).
    -   `updated_at`: Last date and time the user was updated (datetime).
    -   `deleted_at`: Date and time the user was deleted (datetime, optional).


### User

Represents a user of the system with defined roles.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `username`: User's login username (string).
    -   `email`: User's email address (string).
    -   `role_id`: User's role (e.g., "Super Admin", "Admin", "Sales", "Operations") (string).
    -   `is_active`: Boolean indicating if the user is active (boolean).
    -   `password`: User's password (string).
    -   `created_at`: Date and time the user was created (datetime).
    -   `updated_at`: Last date and time the user was updated (datetime).
    -   `deleted_at`: Date and time the user was deleted (datetime, optional).

### Role

Represents a role of the system.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `name`: Role name (e.g., "Super Admin", "Admin", "Sales", "Operations") (string).
    -   `created_at`: Date and time the role was created (datetime).
    -   `updated_at`: Last date and time the role was updated (datetime).
    -   `deleted_at`: Date and time the role was deleted (datetime, optional).

### ClientRequest

Represents a client's request for a vehicle or service.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `client_name`: Name of the client (string,required).
    -   `client_email`: Client's email address (string,required).
    -   `client_phone_number`: Client's email address (string,required).
    -   `client_id_number`: Client's ID number (string,required).
    -   `client_address`: Client's ID number (string,required).
    -   `preferred_method_of_communication`: Client's preferred method of communication (e.g., "Email", "Phone", "In Person") (string,required).
    -   `vehicle_style`: Client's vehicle style (string,required). - "4X4 / SUV", "Mid Size SUV", "Sedan / Coupe", "I'm Flexible"
    -   `vehicle_make_and_model_preference`: Client's vehicle make and model preference (string,required).
    -   `vehicle_year_preference`: Client's vehicle year preference (string,required).
    -   `vehicle_color_preference`: Client's vehicle color preference (string,required).
    -   `intended_use_of_vehicle`: Client's intended use of vehicle (string,required). - "Family Car", "Daily Commute", "Performance", "Luxury & Technology", "Long Distance Trips", "Off-Road", "Utility", "Other"
    -   `budget_range`: Client's budget range.
    -   `delivery_location`: Client's delivery location (string,required).
    -   `special_requests`: Client's special requests (string,optional).
    -   `status`: Current status of the request (e.g., "pending", "in-progress", "completed") (string).
    -   `created_at`: Date and time the request was created (datetime).
    -   `updated_at`: Last date and time the request was updated (datetime).
    -   `deleted_at`: Date and time the request was deleted (datetime, optional).

### ImportJob

Represents an ongoing vehicle import process.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `client_request_id`: ID of the associated client request (string).
    -   `vehicle_id`: ID of the vehicle being imported (string).
    -   `current_milestone`: The current stage of the import job (string) - "order-placed (10%)", "vehicle-purchased (20%)", "deregistration-complete (30%)", "arrival-at-yard (40%)", "qisj-inspection-passed (50%)", "eta-confirmed (60%)", "on-transit (70%)", "clearing-at-port (80%)", "en-route-to-nairobi (90%)", "ready-for-delivery (100%)".
    -   `order_placed_date`: Date when order was placed (datetime, optional).
    -   `vehicle_purchased_date`: Date when vehicle was purchased (datetime, optional).
    -   `deregistration_complete_date`: Date when de-registration was completed (datetime, optional).
    -   `arrival_at_yard_date`: Date of arrival at the yard (datetime, optional).
    -   `qisj_inspection_passed_date`: Date of QISJ inspection pass (datetime, optional).
    -   `eta_confirmed_date`: Date when ETA was confirmed (datetime, optional).
    -   `on_transit_date`: Date when vehicle went on transit (datetime, optional).
    -   `clearing_at_port_date`: Date when clearing at port started (datetime, optional).
    -   `en_route_to_nairobi_date`: Date when vehicle was en route to Nairobi (datetime, optional).
    -   `ready_for_delivery_date`: Date when vehicle was ready for delivery (datetime, optional).
    -   `vessel_tracking_info`: Information for vessel tracking (string, optional).
    -   `created_at`: Date and time the import job was created (datetime).
    -   `updated_at`: Last date and time the import job was updated (datetime).
    -   `deleted_at`: Date and time the import job was deleted (datetime, optional).

### Notification

Represents a system notification.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `message`: The notification message (string).
    -   `type`: Type of notification (e.g., "kpi threshold alert", "new-subscriber", "new-support-ticket", "new-supplier-entry", "overdue-lead") (string).
    -   `target_module`: The module related to the notification (e.g., "dashboard", "inventory", "clients", "crm", "import-jobs", "operations", "settings") (string).
    -   `is_read`: Boolean indicating if the notification has been read (boolean).
    -   `created_at`: Date and time the notification was created (datetime).
    -   `updated_at`: Last date and time the notification was updated (datetime).
    -   `deleted_at`: Date and time the notification was deleted (datetime, optional).

### SupportTicket

Represents a customer support request.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `client_id`: ID of the client who submitted the ticket (string).
    -   `subject`: Subject of the ticket (string).
    -   `description`: Detailed description of the issue (string).
    -   `status`: Current status (e.g., "New", "Open", "Closed") (string).
    -   `assigned_to_user_id`: ID of the user assigned to the ticket (string).
    -   `created_at`: Date and time the ticket was created (datetime).
    -   `updated_at`: Last date and time the ticket was updated (datetime).
    -   `deleted_at`: Date and time the ticket was deleted (datetime, optional).

### WebsiteSubscriber

Represents a new subscriber from the website's MailChimp form.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `email`: Subscriber's email address (string).
    -   `subscription_date`: Date of subscription (datetime).

### CRMLead

Represents a lead in the CRM system.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `client_id`: Associated client ID (string, optional).
    -   `source`: Lead source (e.g., "Import Request", "Local Stock Request", "Website Form") (string).
    -   `status`: Current status (e.g., "New", "Contacted", "Qualified", "Overdue", "Converted", "Lost") (string).
    -   `last_contact_date`: Last date of contact with the lead (datetime, optional).
    -   `next_action_date`: Date for next planned action (datetime, optional).
    -   `assigned_to_user_id`: ID of the user assigned to the lead (string, optional).
    -   `created_at`: Date and time the lead was created (datetime).
    -   `updated_at`: Last date and time the lead was updated (datetime).

### Document

Represents a document in the system (e.g., Playbooks, Sales Documents, Message Templates).

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `name`: Name of the document (string).
    -   `type`: Type of document (e.g., "Playbook", "Sales Document", "Message Template") (string).
    -   `content


### Make - Done

Represents a vehicle make.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `name`: Name of the make (string).
    -   `created_at`: Date and time the make was created (datetime).
    -   `updated_at`: Last date and time the make was updated (datetime).
    -   `deleted_at`: Date and time the make was deleted (datetime, optional).


### Model - Done

Represents a vehicle model.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `make_id`: Foreign key to the Make entity (string).
    -   `name`: Name of the model (string).
    -   `created_at`: Date and time the model was created (datetime).
    -   `updated_at`: Last date and time the model was updated (datetime).
    -   `deleted_at`: Date and time the model was deleted (datetime, optional).
    
### Features - Done

Represents a vehicle feature.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `name`: Name of the feature (string).
    -   `created_at`: Date and time the feature was created (datetime).
    -   `updated_at`: Last date and time the feature was updated (datetime).
    -   `deleted_at`: Date and time the feature was deleted (datetime, optional).
    
### BodyType - Done

Represents a vehicle body type.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `name`: Name of the body type (string).
    -   `created_at`: Date and time the body type was created (datetime).
    -   `updated_at`: Last date and time the body type was updated (datetime).
    -   `deleted_at`: Date and time the body type was deleted (datetime, optional).
    
### Color - Done

Represents a vehicle color.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `name`: Name of the color (string).
    -   `created_at`: Date and time the color was created (datetime).
    -   `updated_at`: Last date and time the color was updated (datetime).
    -   `deleted_at`: Date and time the color was deleted (datetime, optional).


### Supplier - 

Represents a supplier of vehicles.

-   **Attributes:**
    -   `id`: Unique identifier (string).
    -   `name`: Name of the supplier (string).
    -   `created_at`: Date and time the supplier was created (datetime).
    -   `updated_at`: Last date and time the supplier was updated (datetime).
    -   `deleted_at`: Date and time the supplier was deleted (datetime, optional).

    
