import { App, TFile, TFolder, Notice } from 'obsidian';
import { read } from 'hwpx-js';
import * as fs from 'fs';
import * as path from 'path';

export async function convertHwpToMarkdown(app: App, externalPath: string | null, internalFile: TFile | null, destFolder: TFolder) {
	try {
        let buffer: ArrayBuffer;
        let basename = "";

        if (externalPath) {
            new Notice(`Importing ${path.basename(externalPath)}...`);
            const nodeBuffer = fs.readFileSync(externalPath);
            buffer = nodeBuffer.buffer.slice(nodeBuffer.byteOffset, nodeBuffer.byteOffset + nodeBuffer.byteLength);
            basename = path.parse(externalPath).name;
        } else if (internalFile) {
            new Notice(`Converting ${internalFile.name} to Markdown...`);
            buffer = await app.vault.readBinary(internalFile);
            basename = internalFile.basename;
        } else {
            return;
        }

		const doc = read(new Uint8Array(buffer));
		let markdownContent = '';
		
		if (doc.sections) {
			for (const section of doc.sections) {
				for (const para of section.paragraphs) {
					let textContent = "";
					for (const run of para.runs) {
						if (run.t === 'text') {
							textContent += run.text;
						}
					}
					if (textContent.trim().length > 0) {
						markdownContent += textContent + '\n\n';
					}
				}
			}
		}

		const destPath = destFolder.path === '/' ? '' : destFolder.path;
		let newFilePath = `${destPath === '' ? '' : destPath + '/'}${basename}.md`;
		
        // Handle name collision
        let uniquePath = newFilePath;
        let counter = 1;
        while (app.vault.getAbstractFileByPath(uniquePath)) {
            uniquePath = `${destPath === '' ? '' : destPath + '/'}${basename} (${counter}).md`;
            counter++;
        }

		const targetFile = await app.vault.create(uniquePath, markdownContent);
		new Notice(`Created ${targetFile.name}`);
		
		// Optional: Open the newly created file
		const leaf = app.workspace.getLeaf(false);
		if (targetFile instanceof TFile) {
			await leaf.openFile(targetFile);
		}

	} catch (e) {
		new Notice(`Error converting HWP/HWPX: ${e}`);
		console.error(e);
	}
}
