import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

export interface CountryData {
    name: string;
    code: string;
    data: { [year: string]: number | null };
}

export interface Dataset {
    nominal: CountryData[];
    ppp: CountryData[];
    years: string[];
}

const DATA_DIR = path.join(process.cwd(), 'data');

async function parseCSV(filePath: string): Promise<{ data: CountryData[], years: string[] }> {
    const fileContent = fs.readFileSync(filePath, 'utf-8');

    // The first 4 lines are metadata, line 5 is header.
    // We can just parse the whole thing and filter, or skip lines.
    // PapaParse might not handle "skip lines" easily if it expects valid header at line 1.
    // Let's split by newline and take from line 5 onwards.

    const lines = fileContent.split('\n');
    // Find the line that starts with "Country Name"
    const headerIndex = lines.findIndex(l => l.startsWith('"Country Name"'));

    if (headerIndex === -1) {
        throw new Error('Invalid CSV format: Could not find header row');
    }

    const csvContent = lines.slice(headerIndex).join('\n');

    return new Promise((resolve, reject) => {
        Papa.parse(csvContent, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                const rows = results.data as any[];
                const years: string[] = [];

                // Extract years from the first row keys
                if (rows.length > 0) {
                    const keys = Object.keys(rows[0]);
                    // Years are usually 4 digits.
                    keys.forEach(k => {
                        if (/^\d{4}$/.test(k)) {
                            years.push(k);
                        }
                    });
                }

                const countryData: CountryData[] = rows.map(row => {
                    const data: { [year: string]: number | null } = {};
                    years.forEach(year => {
                        const val = row[year];
                        data[year] = val && val.trim() !== '' ? parseFloat(val) : null;
                    });

                    return {
                        name: row['Country Name'],
                        code: row['Country Code'],
                        data
                    };
                }).filter(c => c.name); // Filter out empty lines if any

                resolve({ data: countryData, years });
            },
            error: (err: any) => reject(err)
        });
    });
}

export async function getDatasets(): Promise<Dataset> {
    const nominalFile = path.join(DATA_DIR, 'API_NY.GDP.PCAP.CD_DS2_en_csv_v2_174336.csv');
    const pppFile = path.join(DATA_DIR, 'API_NY.GDP.PCAP.PP.CD_DS2_en_csv_v2_138.csv');

    const [nominalResult, pppResult] = await Promise.all([
        parseCSV(nominalFile),
        parseCSV(pppFile)
    ]);

    return {
        nominal: nominalResult.data,
        ppp: pppResult.data,
        years: nominalResult.years // Assuming years match, which they likely do
    };
}
