/**
 * Utilities for exporting data to various formats.
 */

/**
 * Converts an array of objects to a CSV string.
 * @param data Array of objects to convert
 * @param headers Optional custom headers mapping { key: 'Header Name' }
 */
export function convertToCSV(data: any[], headers?: Record<string, string>): string {
  if (!data || data.length === 0) return '';

  const keys = Object.keys(data[0]);
  const displayHeaders = headers 
    ? keys.map(k => headers[k] || k)
    : keys;

  const csvRows = [
    displayHeaders.join(','), // Header row
    ...data.map(row => 
      keys.map(key => {
        const val = row[key];
        // Handle special cases: null, undefined, strings with commas/quotes
        const cell = val === null || val === undefined ? '' : String(val);
        const escaped = cell.replace(/"/g, '""');
        return `"${escaped}"`;
      }).join(',')
    )
  ];

  return csvRows.join('\n');
}

/**
 * Triggers a browser download of a blob.
 * @param content The string or blob content
 * @param fileName The name of the file to download
 * @param contentType The MIME type (default text/csv)
 */
export function downloadFile(content: string, fileName: string, contentType: string = 'text/csv') {
  const blob = new Blob([content], { type: contentType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  
  // Cleanup
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
