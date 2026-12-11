import { REQUIRED_COLUMNS, type EmployeeRecord } from '../types/hr';

export interface ParseResult {
  ok: true;
  records: EmployeeRecord[];
  rowCount: number;
}

export interface ParseError {
  ok: false;
  error: string;
}

function normalizeDate(val: unknown): string {
  if (val === null || val === undefined || val === '') return '';
  if (typeof val === 'number' && window.XLSX?.SSF?.parse_date_code) {
    const parsed = window.XLSX.SSF.parse_date_code(val);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
    }
  }
  const s = String(val).trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  return s;
}

function toNum(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const n = Number(String(val ?? '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : fallback;
}

function validateAndMapRows(rawRows: Array<Record<string, unknown>>): ParseResult | ParseError {
  if (!rawRows || rawRows.length === 0) {
    return { ok: false, error: 'The uploaded file contains zero data rows.' };
  }

  const headerSet = new Set(Object.keys(rawRows[0]).map((k) => k.trim()));
  const missing = REQUIRED_COLUMNS.filter((col) => !headerSet.has(col));
  if (missing.length > 0) {
    return {
      ok: false,
      error: `Missing required column(s): ${missing.join(', ')}. Existing data was kept unchanged.`,
    };
  }

  const records: EmployeeRecord[] = rawRows
    .filter((raw) => {
      const id = String(raw.Employee_ID ?? '').trim();
      const dept = String(raw.Department ?? '').trim();
      return id !== '' || dept !== '';
    })
    .map((raw) => {
      const attrRaw = String(raw.Attrition ?? '').trim().toLowerCase();
      const attrition: 'Yes' | 'No' = attrRaw === 'yes' || attrRaw === 'true' || attrRaw === '1' ? 'Yes' : 'No';
      return {
        Employee_ID: String(raw.Employee_ID ?? '').trim(),
        Department: String(raw.Department ?? '').trim(),
        Job_Level: String(raw.Job_Level ?? '').trim(),
        Location: String(raw.Location ?? '').trim(),
        Gender: String(raw.Gender ?? '').trim(),
        Age: toNum(raw.Age),
        Tenure_Years: toNum(raw.Tenure_Years),
        Annual_CTC_Lakh: toNum(raw.Annual_CTC_Lakh),
        Work_Mode: String(raw.Work_Mode ?? '').trim(),
        Commute_Minutes: toNum(raw.Commute_Minutes),
        Overtime: String(raw.Overtime ?? '').trim().toLowerCase() === 'yes' ? 'Yes' : 'No',
        Job_Satisfaction: toNum(raw.Job_Satisfaction, 3),
        Work_Life_Balance: toNum(raw.Work_Life_Balance, 3),
        Manager_Rating: toNum(raw.Manager_Rating, 3),
        Performance_Rating: toNum(raw.Performance_Rating, 3),
        Years_Since_Promotion: toNum(raw.Years_Since_Promotion, 0),
        Training_Hours: toNum(raw.Training_Hours, 0),
        Attrition: attrition,
        Exit_Date: attrition === 'Yes' ? normalizeDate(raw.Exit_Date) : '',
        Exit_Type: attrition === 'Yes' ? String(raw.Exit_Type ?? '').trim() : '',
        Exit_Reason: attrition === 'Yes' ? String(raw.Exit_Reason ?? '').trim() : '',
      };
    });

  if (records.length === 0) {
    return { ok: false, error: 'No valid employee rows found in the uploaded file.' };
  }

  return { ok: true, records, rowCount: records.length };
}

export async function parseEmployeeUpload(file: File): Promise<ParseResult | ParseError> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.csv')) {
    if (!window.Papa) {
      return { ok: false, error: 'CSV parser (PapaParse) failed to load.' };
    }
    return new Promise((resolve) => {
      window.Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results: { data: Array<Record<string, unknown>>; errors: Array<{ message: string }> }) => {
          if (results.errors && results.errors.length > 0 && (!results.data || results.data.length === 0)) {
            resolve({ ok: false, error: `CSV parse error: ${results.errors[0].message}` });
            return;
          }
          resolve(validateAndMapRows(results.data || []));
        },
        error: (err: Error) => {
          resolve({ ok: false, error: `CSV read failed: ${err.message}` });
        },
      });
    });
  }

  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    if (!window.XLSX) {
      return { ok: false, error: 'Excel parser (SheetJS) failed to load.' };
    }
    try {
      const buffer = await file.arrayBuffer();
      const workbook = window.XLSX.read(buffer, { type: 'array' });
      const preferredSheet =
        workbook.SheetNames.find((n: string) => n.toLowerCase() === 'employee_data') ??
        workbook.SheetNames[0];
      if (!preferredSheet) {
        return { ok: false, error: 'The Excel workbook has no readable worksheets.' };
      }
      const sheet = workbook.Sheets[preferredSheet];
      const rawRows = window.XLSX.utils.sheet_to_json(sheet, { defval: '' }) as Array<Record<string, unknown>>;
      return validateAndMapRows(rawRows);
    } catch (err) {
      return {
        ok: false,
        error: `Excel parse error: ${err instanceof Error ? err.message : 'Unable to read workbook.'}`,
      };
    }
  }

  return { ok: false, error: 'Please upload a .xlsx or .csv file.' };
}
