import { prepareBackup } from "@/lib/admin/backup";
import { zip } from "@/lib/admin/zip";

export async function GET() {
  // Hors connexion, prepareBackup renvoie vers la page de connexion (requireAdmin).
  const chunks = zip(await prepareBackup());
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await chunks.next();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    async cancel() {
      await chunks.return(undefined);
    },
  });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="mekazone-sauvegarde-${day}.zip"`,
      "Cache-Control": "private, no-store",
    },
  });
}
