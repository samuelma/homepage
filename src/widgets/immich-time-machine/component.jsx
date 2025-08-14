import Container from "components/services/widget/container";
import React, { useEffect, useMemo, useState } from "react";

import { formatProxyUrl } from "utils/proxy/api-helpers";

function formatIso(date) {
  return date.toISOString();
}

function startOfDay(d) {
  const t = new Date(d.getTime());
  t.setHours(0, 0, 0, 0);
  return t;
}

function endOfDay(d) {
  const t = new Date(d.getTime());
  t.setHours(23, 59, 59, 999);
  return t;
}

export default function ImmichTimeMachine({ service }) {
  const widget = service?.widget || {};
  const now = useMemo(() => new Date(), []);
  const minYear = Number.isInteger(widget.minYear) ? widget.minYear : now.getFullYear() - 5;
  const ttl = Number.isInteger(widget.ttl) ? widget.ttl : 60;
  const assetTypesSetting = (widget.assetTypes || "all").toLowerCase();
  const types = useMemo(() => (assetTypesSetting === "photos" ? ["IMAGE"] : assetTypesSetting === "videos" ? ["VIDEO"] : ["IMAGE", "VIDEO"]), [assetTypesSetting]);
  const publicBaseUrl = useMemo(
    () => ((widget.publicUrl || widget.url || "").toString().replace(/\/$/, "")),
    [widget.publicUrl, widget.url],
  );
  const fit = (widget.fit || "cover").toLowerCase(); // "cover" | "contain"
  const anchorClass =
    fit === "contain"
      ? "relative block rounded-md overflow-hidden grid place-items-center mx-auto"
      : "relative block rounded-md overflow-hidden aspect-video grid place-items-center mx-auto";
  const imgFitClass =
    fit === "contain"
      ? "w-auto h-auto max-w-full max-h-64 object-contain"
      : "w-full h-full object-cover";

  const [state, setState] = useState({ loading: true, error: "", item: null, yearsAgo: null });

  useEffect(() => {
    let mounted = true;
    async function runOnce() {
      try {
        setState((s) => ({ ...s, loading: true, error: "" }));

        const currentYear = now.getFullYear();
        const candidates = [];
        for (let y = currentYear; y >= minYear; y -= 1) candidates.push(y);

        let chosen = null;
        let chosenYearsAgo = null;

        // Shuffle candidates for randomness
        for (let i = candidates.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = candidates[i];
          candidates[i] = candidates[j];
          candidates[j] = tmp;
        }

        for (const year of candidates) {
          const target = new Date(now.getTime());
          target.setFullYear(year);
          const after = startOfDay(target);
          const before = endOfDay(target);

          const url = formatProxyUrl(widget, "searchMetadata");

          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15000);
          const resp = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              takenAfter: formatIso(after),
              takenBefore: formatIso(before),
              types,
            }),
            credentials: "omit",
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (!resp.ok) continue;
          const data = await resp.json();
          const assets = Array.isArray(data)
            ? data
            : Array.isArray(data?.assets)
              ? data.assets
              : Array.isArray(data?.assets?.items)
                ? data.assets.items
                : Array.isArray(data?.items)
                  ? data.items
                  : Array.isArray(data?.results)
                    ? data.results
                    : [];
          if (!assets || assets.length === 0) continue;

          const pick = assets[Math.floor(Math.random() * assets.length)];
          chosen = pick;
          chosenYearsAgo = now.getFullYear() - year;
          break;
        }

        if (!mounted) return;
        setState({ loading: false, error: "", item: chosen, yearsAgo: chosenYearsAgo });
      } catch (e) {
        if (!mounted) return;
        setState({ loading: false, error: String(e?.message || e), item: null, yearsAgo: null });
      }
    }

    runOnce();
    const id = setInterval(runOnce, Math.max(5, ttl) * 1000);
    return () => { mounted = false; clearInterval(id); };
  }, [minYear, ttl, types, now, widget]);

  const { loading, error, item, yearsAgo } = state;

  return (
    <Container service={service}>
      {error && <div className="text-xs text-red-400">{error}</div>}
      {!error && loading && <div className="text-xs text-slate-400">Loading…</div>}
      {!error && !loading && !item && <div className="text-xs text-slate-400">No asset found</div>}
      {!error && !loading && item && (
        <div className="relative rounded-md overflow-hidden w-full">
          <a
            href={`/api/services/proxy?${new URLSearchParams({
              group: String(widget.service_group),
              service: String(widget.service_name),
              index: String(widget.index ?? 0),
              endpoint: "assetLink",
              segments: JSON.stringify({ id: item.id }),
            }).toString()}`}
            target="_blank"
            rel="noopener noreferrer"
            className={anchorClass}
          >
            <img
              className={`${imgFitClass} object-center bg-black/50`}
              alt={yearsAgo ? `${yearsAgo} years ago` : "Asset"}
              src={`/api/services/proxy?${new URLSearchParams({
                group: String(widget.service_group),
                service: String(widget.service_name),
                index: String(widget.index ?? 0),
                endpoint: "assetThumb",
                segments: JSON.stringify({ id: item.id }),
              }).toString()}`}
            />
            <div className="pointer-events-none absolute left-1.5 bottom-1.5 bg-black/60 text-white rounded-full px-2 py-0.5 text-[10px]">
              {yearsAgo ? `${yearsAgo} years ago` : ""}
            </div>
          </a>
        </div>
      )}
    </Container>
  );
}


