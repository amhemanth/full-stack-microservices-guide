# Deployment Guide: Publishing to GitHub Pages

This repository is configured to use **MkDocs** with the **Material for MkDocs** theme. This setup is superior to standard GitHub Pages (Jekyll) because it provides:
- **Native support for Mermaid diagrams** (Flowcharts, Sequence diagrams, etc.)
- **Mathematical notation** ($E=mc^2$)
- **Professional navigation** and search
- **Dark mode** support

## Option 1: Automatic Deployment (Recommended)

We have included a GitHub Actions workflow (`.github/workflows/publish-docs.yml`) that automates the entire process.

### Steps:
1.  **Push to GitHub**:
    Push your code to the `main` or `master` branch of your GitHub repository.
    ```bash
    git add .
    git commit -m "Ready for deployment"
    git push origin main
    ```

2.  **Wait for the Build**:
    - Go to the **Actions** tab in your GitHub repository.
    - You will see a workflow named **"Publish GuideBook to GitHub Pages"**.
    - Wait for it to complete successfully (Green checkmark). This usually takes about 1 minute.
    - *Note: This action automatically creates a special branch named `gh-pages` containing the built HTML files.*

3.  **Configure GitHub Pages**:
    - Go to your repository **Settings**.
    - Click on **Pages** in the left sidebar.
    - Under **Build and deployment** > **Source**, ensure **Deploy from a branch** is selected.
    - Under **Branch**, select **`gh-pages`** and ensure the folder is set to `/ (root)`.
    - Click **Save**.

4.  **View Your Site**:
    GitHub will display your site URL at the top of the page (e.g., `https://your-username.github.io/WebApplication-Developer-GuideBook/`).

---

## Option 2: Local Preview

You can preview the site on your local machine to see exactly how it will look before publishing.

### Prerequisites
- [Python](https://www.python.org/downloads/) installed.

### Steps:
1.  **Install MkDocs and Material Theme**:
    Open your terminal and run:
    ```bash
    pip install mkdocs-material
    ```

2.  **Run the Dev Server**:
    In the root of this repository, run:
    ```bash
    mkdocs serve
    ```

3.  **Open in Browser**:
    Visit `http://127.0.0.1:8000`. The site will auto-reload whenever you save changes to a markdown file.

---

## Troubleshooting

### Diagrams not rendering?
- Ensure you are using the MkDocs deployment (Option 1). Standard GitHub Pages (Jekyll) treats Mermaid code blocks as plain text.
- Check that your code block uses the correct language identifier:
  ```mermaid
  graph TD;
      A-->B;
  ```

### "404 Not Found" on GitHub Pages?
- Ensure you selected the `gh-pages` branch in Settings, NOT `main`.
- Wait a few minutes after the first deployment; GitHub sometimes takes a moment to propagate DNS.
