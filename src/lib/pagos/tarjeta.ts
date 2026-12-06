/**
 * Validaciones de tarjeta para la pasarela simulada. Se usan en el navegador
 * (para avisar al escribir) y en el servidor (la validación que cuenta).
 * La tienda nunca guarda el número completo ni el CVV: solo marca y últimos 4.
 */

export const TARJETAS_PRUEBA = [
  { numero: "4111 1111 1111 1111", resultado: "Aprobada", marca: "Visa" },
  { numero: "5555 5555 5555 4444", resultado: "Aprobada", marca: "Mastercard" },
  { numero: "4000 0000 0000 0002", resultado: "Rechazada (fondos insuficientes)", marca: "Visa" },
] as const;

export const soloDigitos = (s: string) => s.replace(/\D/g, "");

export function luhnValido(numero: string) {
  const digits = soloDigitos(numero);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let doble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (doble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    doble = !doble;
  }
  return sum % 10 === 0;
}

export function marcaTarjeta(numero: string): "visa" | "mastercard" | "amex" | "diners" | null {
  const d = soloDigitos(numero);
  if (/^4/.test(d)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(d)) return "mastercard";
  if (/^3[47]/.test(d)) return "amex";
  if (/^3(0[0-5]|[68])/.test(d)) return "diners";
  return null;
}

/** "MM/AA" vigente (se acepta hasta el último día del mes). */
export function vencimientoValido(mmaa: string, hoy = new Date()) {
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(mmaa.trim());
  if (!m) return false;
  const mes = Number(m[1]);
  const anio = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return false;
  const finDeMes = new Date(anio, mes, 0, 23, 59, 59);
  return finDeMes >= hoy;
}

export function formatearNumeroTarjeta(valor: string) {
  return soloDigitos(valor).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
}
