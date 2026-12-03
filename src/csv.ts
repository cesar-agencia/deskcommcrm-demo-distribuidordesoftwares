export function downloadCsv(filename: string, rows: string[][]) {
  const content = rows.map((row) => row.map((cell) => {
    const safe = /^[=+\-@\t\r]/.test(cell.trimStart()) ? `'${cell}` : cell;
    return `"${safe.replaceAll('"', '""')}"`;
  }).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
