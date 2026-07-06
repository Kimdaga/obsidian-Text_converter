import { App, TFolder, TFile, Notice } from 'obsidian';
import { XMLParser } from 'fast-xml-parser';
import * as fs from 'fs';
import * as path from 'path';

const rtfParser = require('rtf-parser');

function parseRtf(rtfStr: string): Promise<any> {
    return new Promise((resolve, reject) => {
        rtfParser.string(rtfStr, (err: any, doc: any) => {
            if (err) reject(err);
            else resolve(doc);
        });
    });
}

export async function convertScrivenerToMarkdown(app: App, externalFolder: string | null, internalFolder: TFolder | null, destFolder: TFolder) {
	try {
        let xmlContent = "";
        let projName = "";
        let scrivFolderPath = "";
        const isExternal = !!externalFolder;

        if (isExternal && externalFolder) {
            new Notice(`Importing Scrivener project: ${path.basename(externalFolder)}...`);
            projName = path.basename(externalFolder).replace(/\.scriv$/, '');
            scrivFolderPath = externalFolder;
            const files = fs.readdirSync(externalFolder);
            const scrivxName = files.find(f => f.endsWith('.scrivx'));
            if (!scrivxName) {
                new Notice(`No .scrivx file found in ${externalFolder}`);
                return;
            }
            xmlContent = fs.readFileSync(path.join(externalFolder, scrivxName), 'utf-8');
        } else if (internalFolder) {
            new Notice(`Converting Scrivener project: ${internalFolder.name}...`);
            projName = internalFolder.name.replace(/\.scriv$/, '');
            scrivFolderPath = internalFolder.path;
            const scrivxFile = internalFolder.children.find(c => c instanceof TFile && c.extension === 'scrivx') as TFile;
            if (!scrivxFile) {
                new Notice(`No .scrivx file found in ${internalFolder.name}`);
                return;
            }
            xmlContent = await app.vault.read(scrivxFile);
        } else {
            return;
        }

		const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });
		const jsonObj = parser.parse(xmlContent);

		const binderItems = jsonObj?.ScrivenerProject?.Binder?.BinderItem;
		if (!binderItems) {
			new Notice("No Binder items found.");
			return;
		}

		let destBasePath = destFolder.path === '/' ? '' : destFolder.path;
		let projectDestPath = `${destBasePath === '' ? '' : destBasePath + '/'}${projName}`;
		
		if (!app.vault.getAbstractFileByPath(projectDestPath)) {
			await app.vault.createFolder(projectDestPath);
		}

		// recursively process binder
		const processItem = async (item: any, currentPath: string) => {
			if (Array.isArray(item)) {
				for (const i of item) {
					await processItem(i, currentPath);
				}
				return;
			}
			
			if (!item) return;

			const title = (item.Title || "Untitled").replace(/[/\\?%*:|"<>]/g, '-'); // sanitize
			const uuid = item["@_UUID"];
			const children = item.Children?.BinderItem;
			const hasChildren = !!children;
			
			let textContent = "";
			if (uuid) {
                try {
                    let rtfStr = "";
                    if (isExternal) {
                        const rtfPath = path.join(scrivFolderPath, 'Files', 'Data', uuid, 'content.rtf');
                        if (fs.existsSync(rtfPath)) {
                            rtfStr = fs.readFileSync(rtfPath, 'utf-8');
                        }
                    } else {
                        const rtfPath = `${scrivFolderPath}/Files/Data/${uuid}/content.rtf`;
                        const rtfFile = app.vault.getAbstractFileByPath(rtfPath);
                        if (rtfFile instanceof TFile) {
                            rtfStr = await app.vault.read(rtfFile);
                        }
                    }
                    if (rtfStr) {
                        const doc = await parseRtf(rtfStr);
                        if (doc && doc.content) {
                            for (const p of doc.content) {
                                if (p.content) {
                                    for (const span of p.content) {
                                        textContent += span.value;
                                    }
                                }
                                textContent += '\n\n';
                            }
                        }
                    }
                } catch(e) {
                    console.error(`Failed to parse RTF for ${title}:`, e);
                }
			}

			if (hasChildren) {
				const newFolderPath = `${currentPath}/${title}`;
				if (!app.vault.getAbstractFileByPath(newFolderPath)) {
					await app.vault.createFolder(newFolderPath);
				}
				
				if (textContent.trim().length > 0) {
					const mdPath = `${newFolderPath}/_index.md`;
					await app.vault.create(mdPath, textContent);
				}
				
				await processItem(children, newFolderPath);
			} else {
				const mdPath = `${currentPath}/${title}.md`;
				let uniquePath = mdPath;
				let counter = 1;
				while (app.vault.getAbstractFileByPath(uniquePath)) {
					uniquePath = `${currentPath}/${title} (${counter}).md`;
					counter++;
				}
				
				await app.vault.create(uniquePath, textContent);
			}
		};

		await processItem(binderItems, projectDestPath);
		new Notice(`Scrivener project ${projName} imported successfully!`);

	} catch (e) {
		new Notice(`Error converting Scrivener: ${e}`);
		console.error(e);
	}
}
