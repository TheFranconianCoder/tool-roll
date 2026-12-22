class SourceModalState {
    open = $state(false);
    title = $state('');
    code = $state('');

    show(title: string, code: string): void {
        this.title = title;
        this.code = code;
        this.open = true;
    }

    close(): void {
        this.open = false;
    }
}

export const sourceModal = new SourceModalState();
