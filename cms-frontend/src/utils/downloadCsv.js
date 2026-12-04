/**
 * Download a Blob as a CSV file via the browser's native download mechanism.
 *
 * @param {Blob} blob - The binary CSV data (usually from an API with responseType: 'blob')
 * @param {string} filename - The suggested filename for the download (e.g. 'chargers_export.csv')
 */
export function downloadCsvBlob(blob, filename = 'export.csv') {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();

    // Clean up
    link.remove();
    window.URL.revokeObjectURL(url);
}
