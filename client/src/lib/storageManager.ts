
export interface ScanRecord {
  id: string;
  timestamp: number;
  date: string;
  machineType: string;
  machineName: string;
  healthScore: number;
  status: 'healthy' | 'warning' | 'critical';
  spectrogramData: any;
  findings: any[];
  recommendations: string[];
}

export class StorageManager {
  private static STORAGE_KEY = 'acoustic_doctor_scans';
  private static MAX_RECORDS = 50;

  static saveScan(record: Omit<ScanRecord, 'id' | 'timestamp' | 'date'>): ScanRecord {
    const id = `LOG-${Date.now().toString(36).toUpperCase()}`;
    const timestamp = Date.now();
    const date = new Date().toLocaleString();

    const fullRecord: ScanRecord = {
      id,
      timestamp,
      date,
      ...record
    };

    const records = this.getAllScans();
    records.unshift(fullRecord);

    // Keep only the most recent records
    if (records.length > this.MAX_RECORDS) {
      records.splice(this.MAX_RECORDS);
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(records));
    return fullRecord;
  }

  static getAllScans(): ScanRecord[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static getScanById(id: string): ScanRecord | null {
    const scans = this.getAllScans();
    return scans.find(s => s.id === id) || null;
  }

  static deleteScan(id: string): void {
    const scans = this.getAllScans().filter(s => s.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(scans));
  }

  static exportToCSV(scans: ScanRecord[]): string {
    const headers = ['ID', 'Date', 'Machine', 'Health Score', 'Status', 'Primary Issue'];
    const rows = scans.map(s => [
      s.id,
      s.date,
      s.machineName,
      s.healthScore,
      s.status,
      s.findings[0]?.description || 'N/A'
    ]);

    return [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
  }

  static downloadCSV(scans: ScanRecord[], filename: string = 'acoustic_doctor_export.csv'): void {
    const csv = this.exportToCSV(scans);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
