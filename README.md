# Jekyll Image Renamer

A VSCode extension to rename image files referenced in Markdown directly from the editor.

## Features

- Right-click on a markdown image link (e.g. `![alt](path/to/image.png)`).
- Select "Rename Image File".
- Enter the new filename.
- The extension renames the file on disk and updates the link in the markdown file.

## Installation

1. Open VSCode.
2. Go to the **Extensions** view (`Ctrl+Shift+X`).
3. Click the **...** (Views and More Actions) menu in the top right of the Extensions pane.
4. Select **Install from VSIX...**.
5. Select the `jekyll-image-renamer-0.0.1.vsix` file from the project directory.

## Usage

1. Open a Markdown file in your Jekyll project.
2. Place your cursor anywhere on a markdown image reference: `![alt text](/assets/images/my-image.png)`.
3. Right-click and select **Rename Image File**.
4. Type the new filename (including extension) and press **Enter**.
5. The file on disk will be renamed, and the markdown text will be updated automatically.

## Building from Source

If you want to modify the extension or rebuild the package:

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Compile and Package**:
    Run the following command to generate a new `.vsix` file:
    ```bash
    npx @vscode/vsce package
    ```
    This will create a `jekyll-image-renamer-x.x.x.vsix` file in the root directory.

