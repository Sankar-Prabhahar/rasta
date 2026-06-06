import Papa from "papaparse";
import * as XLSX from "xlsx";

export const parseFile = (file) => {
  return new Promise((resolve, reject) => {
    const fileExtension = file.name.split(".").pop().toLowerCase();

    if (fileExtension === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(results.errors);
          } else {
            const validRows = filterValidRows(results.data);
            resolve(validRows);
          }
        },
        error: (err) => {
          reject(err);
        },
      });
    } else if (["xlsx", "xls"].includes(fileExtension)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });

          // Assume first sheet
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];

          // Convert to JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
          const validRows = filterValidRows(jsonData);
          resolve(validRows);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error("Unsupported file format. Please upload CSV or Excel."));
    }
  });
};

const filterValidRows = (data) => {
  return data
    .map((row) => {
      // Create a new object with normalized keys
      const normalized = { ...row };

      // Find keys for Lat/Lng loosely
      const latKey = Object.keys(row).find((k) => /^(lat|latitude)$/i.test(k));
      const lngKey = Object.keys(row).find((k) =>
        /^(lng|long|longitude)$/i.test(k)
      );
      const addrKey = Object.keys(row).find((k) =>
        /^(address|location)$/i.test(k)
      );
      const nameKey = Object.keys(row).find((k) =>
        /^(client name|name|client)$/i.test(k)
      );

      if (latKey) normalized.Lat = row[latKey];
      if (lngKey) normalized.Lng = row[lngKey];
      if (addrKey) normalized.Address = row[addrKey];
      if (nameKey) normalized.Client = row[nameKey];

      return normalized;
    })
    .filter((row) => {
      // Must have at least basic info
      return row.Address || (row.Lat && row.Lng);
    });
};
