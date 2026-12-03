/**
 * Validación de formato mínimo de identificación ecuatoriana (Cédula 10 dígitos o RUC 13 dígitos).
 */
export function isValidIdentificacionFormat(cleanId: string): boolean {
  return /^\d{10}(\d{3})?$/.test(cleanId);
}

/**
 * Validación de dato cruzado (LOPDP):
 * Verifica si el número de comprobante ingresado coincide con algún registro del titular.
 * Soporta formato completo ("001-901-000000259"), secuencia ("000000259"), o sin ceros ("259").
 */
export function matchesReferenceDocument(
  input: string,
  candidates: Array<string | number | undefined | null>
): boolean {
  const cleanInput = input.trim().toUpperCase();
  if (!cleanInput || cleanInput.length < 3) return false;
  const inputNoZeros = cleanInput.replace(/^0+/, '');

  for (const rawCand of candidates) {
    if (rawCand === undefined || rawCand === null) continue;
    const cand = String(rawCand).trim().toUpperCase();
    if (!cand) continue;

    if (cand === cleanInput) return true;

    const lastPart = cand.includes('-') ? cand.split('-').pop() || cand : cand;
    if (lastPart === cleanInput) return true;

    const candNoZeros = lastPart.replace(/^0+/, '');
    if (inputNoZeros.length >= 1 && candNoZeros === inputNoZeros) return true;
  }
  return false;
}
