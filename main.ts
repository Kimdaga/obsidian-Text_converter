import { Plugin, TFile, TFolder, Notice } from 'obsidian';
import { convertHwpToMarkdown } from './hwp-converter';
import { convertScrivenerToMarkdown } from './scrivener-converter';
import { DestinationSuggestModal } from './DestinationSuggestModal';

export default class KoreanFormatsPlugin extends Plugin {
	async onload() {
		console.log('Loading Korean Formats Plugin');

        let dialog: any = null;
        try {
            const electron = require('electron');
            dialog = electron.remote ? electron.remote.dialog : electron.dialog;
        } catch(e) {
            console.log('Electron not available, OS dialog will not work.');
        }

        // Command to import HWP/HWPX
        this.addCommand({
            id: 'import-external-hwp',
            name: 'Import External HWP/HWPX Document',
            callback: () => {
                if (!dialog) { new Notice("Electron dialog not available."); return; }
                dialog.showOpenDialog({
                    properties: ['openFile', 'multiSelections'],
                    filters: [{ name: 'HWP/HWPX Files', extensions: ['hwp', 'hwpx'] }]
                }).then((result: any) => {
                    if (!result.canceled && result.filePaths.length > 0) {
                        new DestinationSuggestModal(this.app, (destFolder) => {
                            for (const fp of result.filePaths) {
                                convertHwpToMarkdown(this.app, fp, null, destFolder);
                            }
                        }).open();
                    }
                }).catch((err: any) => console.error(err));
            }
        });

        // Command to import Scrivener
        this.addCommand({
            id: 'import-external-scriv',
            name: 'Import External Scrivener Project',
            callback: () => {
                if (!dialog) { new Notice("Electron dialog not available."); return; }
                dialog.showOpenDialog({
                    properties: ['openDirectory']
                }).then((result: any) => {
                    if (!result.canceled && result.filePaths.length > 0) {
                        for (const fp of result.filePaths) {
                            if (!fp.endsWith('.scriv')) {
                                new Notice("Selected folder does not end with .scriv");
                                continue;
                            }
                            new DestinationSuggestModal(this.app, (destFolder) => {
                                convertScrivenerToMarkdown(this.app, fp, null, destFolder);
                            }).open();
                        }
                    }
                }).catch((err: any) => console.error(err));
            }
        });

        // Ribbon icons
        this.addRibbonIcon('document', 'Import HWP/HWPX', () => {
            (this.app as any).commands.executeCommandById('text-converter:import-external-hwp');
        });
        
        this.addRibbonIcon('folder', 'Import Scrivener', () => {
            (this.app as any).commands.executeCommandById('text-converter:import-external-scriv');
        });

		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				if (file instanceof TFile && (file.extension === 'hwp' || file.extension === 'hwpx')) {
					menu.addItem((item) => {
						item
							.setTitle("Convert to Markdown")
							.setIcon("document")
							.onClick(() => {
                                const parent = file.parent || this.app.vault.getRoot();
								convertHwpToMarkdown(this.app, null, file, parent);
							});
					});
				} else if (file instanceof TFolder && file.name.endsWith('.scriv')) {
					menu.addItem((item) => {
						item
							.setTitle("Convert Scrivener to Markdown")
							.setIcon("document")
							.onClick(() => {
                                const parent = file.parent || this.app.vault.getRoot();
								convertScrivenerToMarkdown(this.app, null, file, parent);
							});
					});
				}
			})
		);
	}

	onunload() {
		console.log('Unloading Korean Formats Plugin');
	}
}
