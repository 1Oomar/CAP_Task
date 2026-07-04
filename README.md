# Supplier Product Management API (SAP CAP & TypeScript)

A clean, production-ready implementation of the Supplier Product Management system built on the SAP Cloud Application Programming Model (CAP) and TypeScript. This application serves as a procurement extension layer, enabling enterprise users to manage vendor relationships, catalogue core product inventories, process user reviews, and enforce backend data schema validations.

---

## 📂 Project Architecture & Directory Breakdown

* **`db/` (Data Layer):** * `data-model.cds`: Defines the core enterprise database schema (`Suppliers`, `Products`, and `ProductReviews`) using structured relationships (Associations and Compositions) along with framework aspects like `cuid` and `managed`.
    * `data/`: Contains pre-seeded mock database data using named `.csv` flat files to load runtime memory instantly.
* **`srv/` (Service Layer):**
    * `catalog-service.cds`: Exposes the transactional OData V4 REST endpoints, configures transactional state management via Draft Mode (`@odata.draft.enabled`), and declares layout presentation definitions via `@UI` metadata annotations.
    * `catalog-service.ts`: Implements custom custom event handlers (e.g., intercepting entity creation for data validation rules and computing aggregate metrics like product rating loops).
* **`app/` (Frontend Application Layer):**
    * `Product-UI/`: A zero-code frontend interface generated dynamically using SAP Fiori Elements based entirely on the backend data annotations.
* **`test/` (Automated Testing Framework):**
    * `catalog-service.test.ts`: Jest-driven integration suite performing end-to-end integration tests over the local mock service endpoints.

---

## 🛠️ Installation & Setup

1.  **Install System Dependencies:**
    Download and initialize all standard node modules, the localized compiler framework, and standard native runtime connectors:
    ```bash
    npm install
    ```

2.  **Add Missing Local Platform Connectors:**
    Ensure the Node.js database bridge engine and automated client utilities are explicitly installed in your local directory scope:
    ```bash
    npm install sqlite3 axios
    ```

---

## 🚀 Running the Application Local Runtime

Launch the central CAP compiler engine using the local watch loop. This will automatically spin up an in-memory SQLite database instance, populate it with mock data files, and boot the HTTP server:

```bash
npm run watch