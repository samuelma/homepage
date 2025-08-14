import getServiceWidget from "utils/config/service-helpers";
import { formatApiCall } from "utils/proxy/api-helpers";
import { httpProxy } from "utils/proxy/http";
import widgets from "widgets/widgets";

export default async function immichTimeMachineProxy(req, res) {
  const { group, service, endpoint, index } = req.query;
  if (!group || !service) return res.status(400).json({ error: "Invalid proxy service type" });

  const widget = await getServiceWidget(group, service, index);
  if (!widget || !widgets[widget.type]?.api) return res.status(400).json({ error: "Invalid widget configuration" });

  const url = new URL(formatApiCall(widgets[widget.type].api, { endpoint, ...widget }));
  const params = {
    method: req.method || "GET",
    headers: {
      ...(req.headers["content-type"] ? { "Content-Type": req.headers["content-type"] } : {}),
      "x-api-key": widget.key,
    },
    body: req.body ?? undefined,
  };

  const [status, contentType, data] = await httpProxy(url, params);
  if (contentType) res.setHeader("Content-Type", contentType);
  return res.status(status).send(data);
}


