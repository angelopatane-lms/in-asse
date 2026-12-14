import { cercaComuni } from "@/lib/comuni";

export function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return Response.json(cercaComuni(q.slice(0, 60)));
}
