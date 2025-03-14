export * from "./lib/google_cloud/storage_utils";
import { DateTimeResolver } from "graphql-scalars";
import crypto from "crypto";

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
 * Millisegundos desde la epoca.
 */
export function nowSinceEpoch(): number {
  return new Date().getTime();
}

/**
 * Crea grupos de arreglos de cierto tamaño
 * @param list Lista a convertir
 * @param size Tamaño de los grupos
 */
export function groupArray<T>(list: Array<T>, size: number): Array<Array<T>> {
  let groups = list.length / size;
  if (!isInteger(groups)) {
    groups = Math.floor(groups + 1);
  }

  const result: Array<Array<T>> = [];

  for (let i = 0; i < groups; i++) {
    if (i === groups - 1) {
      result.push(list.slice(size * i, list.length));
    } else {
      result.push(list.slice(size * i, size * (i + 1)));
    }
  }

  return result;
}

/**
 * Evalua si un number es entero o contiene decimales
 * @param num Numero a evaluar
 */
export function isInteger(num: number): boolean {
  return num % 1 === 0;
}

export function compare(a?: number, b?: number): number {
  if (a === null && b === null) {
    return 0;
  }
  if (a === null) {
    return Number.NEGATIVE_INFINITY;
  }
  if (b === null) {
    return Number.POSITIVE_INFINITY;
  }

  return (a ?? 0) - (b ?? 0);
}


export function generateKey() {
  const bytes = crypto.randomBytes(16);
  const key = bytes.toString("hex");
  return key;
}

export function hashKey(key: string) {
  const hash = crypto.createHash("sha256");
  hash.update(key);
  const hashedKey = hash.digest("hex");
  return hashedKey;
}
