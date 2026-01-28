import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {
    let disposable = vscode.commands.registerCommand('jekyll-image-renamer.renameImage', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return;
        }

        const document = editor.document;
        const selection = editor.selection;
        const position = selection.active;
        const line = document.lineAt(position.line);
        const text = line.text;

        // Regex to match Markdown images: ![alt](url) or ![alt](url "title")
        // We capture the content inside the parentheses.
        const imageRegex = /!\[.*?\]\((.*?)\)/g;
        let match;
        let targetPath: string | undefined;
        let range: vscode.Range | undefined;

        while ((match = imageRegex.exec(text)) !== null) {
            const start = match.index;
            const end = match.index + match[0].length;
            
            if (position.character >= start && position.character <= end) {
                let urlContent = match[1];
                
                // Handle title: "path/to/image.png \"Title\""
                // We assume the URL does not contain spaces if a title is present, 
                // or the user uses standard Markdown.
                // A simple heuristic: split by space quote.
                // Or just take the first part if there's a space-quote sequence.
                const titleIndex = urlContent.indexOf(' "');
                if (titleIndex !== -1) {
                    urlContent = urlContent.substring(0, titleIndex);
                }

                targetPath = urlContent;
                
                // Calculate range for replacement. 
                // We replace the EXACT text of the URL in the document.
                // Note: If we stripped the title for logic, we still need to find the range of the URL *in the text*.
                // targetPath is now the clean URL.
                const urlStart = text.indexOf(targetPath, start);
                range = new vscode.Range(position.line, urlStart, position.line, urlStart + targetPath.length);
                break;
            }
        }

        if (!targetPath || !range) {
            vscode.window.showErrorMessage('No image reference found at cursor.');
            return;
        }

        // Decode URI (e.g. %20 -> space)
        try {
            targetPath = decodeURIComponent(targetPath);
        } catch (e) {
            // ignore
        }

        // Resolve absolute path
        let absoluteOldPath: string | null = null;
        const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
        
        if (targetPath.startsWith('/') && workspaceFolder) {
            // Absolute path relative to workspace root (Jekyll standard)
            absoluteOldPath = path.join(workspaceFolder.uri.fsPath, targetPath);
        } else {
            // Relative path
            const folder = path.dirname(document.uri.fsPath);
            absoluteOldPath = path.join(folder, targetPath);
        }

        if (!fs.existsSync(absoluteOldPath)) {
            // Try to see if it exists? 
            // Maybe the user pasted it but hasn't renamed the file on disk yet?
            // Or maybe the user wants to rename a file that DOES exist to something else.
            // If the file doesn't exist, we can't rename it on disk.
             vscode.window.showErrorMessage(`File not found on disk: ${absoluteOldPath}`);
             return;
        }

        const oldFilename = path.basename(absoluteOldPath);
        const newFilenameInput = await vscode.window.showInputBox({
            prompt: 'Enter new filename',
            value: oldFilename
        });

        if (!newFilenameInput || newFilenameInput === oldFilename) {
            return;
        }

        const newPathPart = path.join(path.dirname(targetPath), newFilenameInput);
        // Ensure forward slashes for markdown
        const normalizedNewPath = newPathPart.split(path.sep).join('/');

        const absoluteNewPath = path.join(path.dirname(absoluteOldPath), newFilenameInput);

        try {
            fs.renameSync(absoluteOldPath, absoluteNewPath);
        } catch (error) {
            vscode.window.showErrorMessage(`Error renaming file: ${error}`);
            return;
        }

        // Update editor
        editor.edit(editBuilder => {
            if (range) {
                editBuilder.replace(range, normalizedNewPath);
            }
        });
        
        vscode.window.showInformationMessage(`Renamed ${oldFilename} to ${newFilenameInput}`);
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}
