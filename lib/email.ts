/** Checked in the form and again on the server. A leading = + or - would be read as a formula by a spreadsheet. */
export const EMAIL = /^(?![=+-])[^\s@,;<>()[\]\\"]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
