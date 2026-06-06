import Papa from "papaparse";

export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true, // Expects header row
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(results.errors);
        } else {
          // Normalize data: expect Address, Lat, Lng columns
          // For prototype, we might try to map loosely
          const validRows = results.data.filter(
            (row) => row.Address || (row.Lat && row.Lng)
          );
          resolve(validRows);
        }
      },
      error: (err) => {
        reject(err);
      },
    });
  });
};
