export interface ErpSettings {
    apiKey: string;
}

export async function saveSettings(settings: ErpSettings): Promise<void> {
    const response = await fetch('/api/erp/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
    });

    if (!response.ok) {
        throw new Error(`Saving the ERP settings failed with ${response.status}`);
    }
}
