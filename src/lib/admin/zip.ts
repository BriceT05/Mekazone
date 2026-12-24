import "server-only";
import { crc32 } from "node:zlib";

export type ZipEntry = { name: string; data: Uint8Array };

const DOS_1980 = 0x0021; // Date minimale du format : la date utile est dans le nom du fichier.
const UTF8_NAMES = 0x0800;

function header(signature: number, size: number, entry: { name: Buffer; crc: number; length: number }, at: number) {
  const bytes = Buffer.alloc(size);
  bytes.writeUInt32LE(signature, 0);
  bytes.writeUInt16LE(20, at - 2);
  bytes.writeUInt16LE(UTF8_NAMES, at);
  bytes.writeUInt16LE(DOS_1980, at + 6);
  bytes.writeUInt32LE(entry.crc, at + 8);
  bytes.writeUInt32LE(entry.length, at + 12);
  bytes.writeUInt32LE(entry.length, at + 16);
  bytes.writeUInt16LE(entry.name.length, at + 20);
  return bytes;
}

/** Fichier .zip envoyé au fur et à mesure, sans compression : les photos sont déjà compressées. */
export async function* zip(entries: AsyncIterable<ZipEntry>): AsyncGenerator<Uint8Array> {
  const directory: Buffer[] = [];
  let offset = 0;
  for await (const { name, data } of entries) {
    const entry = { name: Buffer.from(name), crc: crc32(data), length: data.length };
    const local = header(0x04034b50, 30, entry, 6);
    const central = header(0x02014b50, 46, entry, 8);
    central.writeUInt16LE(20, 4);
    central.writeUInt32LE(offset, 42);
    directory.push(central, entry.name);
    yield local;
    yield entry.name;
    yield data;
    offset += local.length + entry.name.length + data.length;
  }
  const listing = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(directory.length / 2, 8);
  end.writeUInt16LE(directory.length / 2, 10);
  end.writeUInt32LE(listing.length, 12);
  end.writeUInt32LE(offset, 16);
  yield listing;
  yield end;
}
