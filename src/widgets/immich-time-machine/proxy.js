import getServiceWidget from "utils/config/service-helpers";
import { formatApiCall } from "utils/proxy/api-helpers";
import { httpProxy } from "utils/proxy/http";
import widgets from "widgets/widgets";

export default async function immichTimeMachineProxy(req, res) {
  const { group, service, endpoint, index } = req.query;
  if (!group || !service) return res.status(400).json({ error: "Invalid proxy service type" });

  const widget = await getServiceWidget(group, service, index);
  if (!widget || !widgets[widget.type]?.api) return res.status(400).json({ error: "Invalid widget configuration" });

  // Special endpoint to return a 302 to the public URL of the asset
  if (endpoint === "assetLink") {
    const url = (widget.publicUrl || widget.url || "").toString().replace(/\/$/, "");
    const segments = req.query.segments ? JSON.parse(req.query.segments) : {};
    if (!url || !segments.id) return res.status(400).json({ error: "Missing public url or id" });
    return res.redirect(302, `${url}/photos/${segments.id}`);
  }

  const url = new URL(formatApiCall(widgets[widget.type].api, { endpoint, ...widget }));
  // Ensure body is a string when forwarding
  let forwardBody = undefined;
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "string") forwardBody = req.body;
    else if (Buffer.isBuffer(req.body)) forwardBody = req.body;
    else forwardBody = JSON.stringify(req.body);
  }

  const params = {
    method: req.method || "GET",
    headers: {
      ...(req.headers["content-type"] ? { "Content-Type": req.headers["content-type"] } : {}),
      "x-api-key": widget.key,
    },
    body: forwardBody,
  };

  const [status, contentType, data] = await httpProxy(url, params);
  if (contentType) res.setHeader("Content-Type", contentType);
  return res.status(status).send(data);
}


