# Potential Bug Report & Static Analysis

## Summary
A static analysis scan was performed on `client/src`, `server/routes`, and `ml_service`. The following potential issues were identified, primarily related to environment configuration, logging, and hardcoded values.

## 1. Hardcoded URLs & Environment Variables

### Client (`client/src`)
*   **File:** `client/src/utils/api.js`
    *   **Issue:** Hardcoded fallback URL `http://localhost:3001/api`.
    *   **Code:** `const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';`
    *   **Impact:** If `VITE_API_URL` is not set in a production environment, the client will attempt to connect to `localhost`, causing connection failures for end-users.
    *   **Recommendation:** Ensure `VITE_API_URL` is strictly required for production builds or fallback to a relative path (e.g., `/api`) if served from the same origin.

### Server (`server/routes`)
*   **File:** `server/routes/ai.js`
    *   **Issue:** Hardcoded fallback URL for ML Service `http://localhost:8000`.
    *   **Code:** `const ML_URL = () => process.env.ML_SERVICE_URL || 'http://localhost:8000';`
    *   **Impact:** If `ML_SERVICE_URL` is missing, the Node.js backend will fail to communicate with the Python ML service in containerized or distributed environments.
    *   **Recommendation:** Make `ML_SERVICE_URL` a required environment variable or use a service discovery name (e.g., `http://ml_service:8000`).
*   **File:** `server/routes/timmanna.js`
    *   **Issue:** Fallback API Key.
    *   **Code:** `process.env.GEMINI_API_KEY || 'mock-key'`
    *   **Impact:** Using a mock key will cause API calls to fail silently or unpredictably if the real key is missing.

### ML Service (`ml_service`)
*   **File:** `ml_service/main.py`
    *   **Issue:** Hardcoded documentation URLs in startup logs.
    *   **Code:** `print("API Documentation: http://localhost:8000/docs")`
    *   **Impact:** Misleading logs if the service runs on a different port or host.

## 2. Console Logs & Debugging Artifacts

### Server (`server/routes`)
*   **File:** `server/routes/timmanna.js`
    *   **Issue:** Multiple `console.log` statements left in production code.
    *   **Examples:**
        *   `console.log("Fetching prices for ${crop} in ${market}");`
        *   `console.log("Received Timmanna request: "${userText}"");`
    *   **Impact:** Clutters production logs and may leak sensitive user data (e.g., user queries).
    *   **Recommendation:** Replace with a proper logging library (e.g., `winston`, `pino`) or remove/disable in production.

### ML Service (`ml_service`)
*   **File:** `ml_service/main.py`, `ml_service/create_dummy_models.py`
    *   **Issue:** Extensive use of `print()` for logging.
    *   **Impact:** `print()` outputs to `stdout` which may be buffered or lost in some WSGI/ASGI production environments.
    *   **Recommendation:** Use Python's standard `logging` module.

## 3. TODOs and Missing Logic
*   No explicit `TODO` or `FIXME` comments were found in the scanned directories.

## 4. Other Observations
*   **Redundant Variables:** In `server/routes/ai.js`, `const mlServiceUrl` is defined inside route handlers but often unused in favor of the global `ML_URL()` helper.
*   **External Dependencies:** `server/routes/ai.js` contains a hardcoded URL for NASA POWER API (`https://power.larc.nasa.gov/...`). Ensure this external dependency is reliable or configurable.
