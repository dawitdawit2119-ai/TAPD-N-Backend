import faker from "faker";
import { DateTimeResolver } from "graphql-scalars";

export const GraphQLDateTime = DateTimeResolver;

export function removeOidsRecursive(json: any) {
  return Object.fromEntries(
    Object.entries(json).map(([att, value]) => {
      if ((value as any).$oid) return [att, (value as any).$oid];
      if (Array.isArray(value))
        return value.map((it) => removeOidsRecursive(it));

      return [att, value];
    })
  );
}

export function requireOrThrow<T>(instance?: T, name?: string): T {
  if (!instance) throw Error(`El campo "${name}" es requerido`);

  return instance;
}

/**
 * Milisegundos desde la epoca.
 */
export function nowSinceEpoch(): number {
  return new Date().getTime();
}

/**
 * Dias desde la epoca.
 */
export function nowSinceEpochInDays(): number {
  return Math.floor(new Date().getTime() / (1000 * 3600 * 24));
}

/**
 * Genera un ID unico para el dia de hoy
 */
export function generateDayId(): string {
  const date = new Date();
  return `${date.getFullYear()}${date
    .getMonth()
    .toString()
    .padStart(2, "0")}${date.getDate().toString().padStart(2, "0")}`;
}

export function generateRandomPhoneNumber(): string {
  let res = "";

  for (let i = 0; i < 10; i++) {
    res += faker.helpers.randomize([
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
    ]);
  }

  return res;
}
