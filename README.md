# Getman VS Code Extension

A basic Postman-like HTTP client for VS Code.

## Development

To get started with development:

1.  **Install Dependencies:**
    ```bash
    npm install
    npm install --prefix webview-ui
    ```

2.  **Build the Extension and Webview:**
    ```bash
    npm run compile
    npm run build --prefix webview-ui
    ```

3.  **Run the Extension:**
    - Open this project in VS Code.
    - Press `F5` to open a new Extension Development Host window.
    - The Getman sidebar will be available in the Explorer view.
