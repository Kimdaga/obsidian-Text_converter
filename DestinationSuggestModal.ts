import { App, FuzzySuggestModal, TFolder } from 'obsidian';

export class DestinationSuggestModal extends FuzzySuggestModal<TFolder> {
    private onChoose: (result: TFolder) => void;

    constructor(app: App, onChoose: (result: TFolder) => void) {
        super(app);
        this.onChoose = onChoose;
        this.setPlaceholder("Select destination folder in Vault...");
    }

    getItems(): TFolder[] {
        const root = this.app.vault.getRoot();
        const allFolders = this.app.vault.getAllLoadedFiles().filter(f => f instanceof TFolder) as TFolder[];
        // Filter out root from allFolders if it exists to avoid duplicates, though getAllLoadedFiles usually doesn't include root '/'
        return [root, ...allFolders.filter(f => f.path !== '/')];
    }

    getItemText(item: TFolder): string {
        return item.path === '/' ? '/' : item.path;
    }

    onChooseItem(item: TFolder, evt: MouseEvent | KeyboardEvent): void {
        this.onChoose(item);
    }
}
