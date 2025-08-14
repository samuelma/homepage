import Container from "components/services/widget/container";
import React, { useEffect, useMemo, useState } from "react";

import { formatProxyUrl } from "utils/proxy/api-helpers";

function coalesceDate(asset) {
  return asset?.takenAt || asset?.localDateTime || asset?.exifInfo?.dateTimeOriginal || asset?.fileCreatedAt || null;
}

function formatDateLabel(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
}

export default function ImmichFavorite({ service }) {
  const widget = service?.widget || {};
  const ttl = Number.isInteger(widget.ttl) ? widget.ttl : 60;
  const assetTypesSetting = (widget.assetTypes || "all").toLowerCase();
  const types = useMemo(
    () => (assetTypesSetting === "photos" ? ["IMAGE"] : assetTypesSetting === "videos" ? ["VIDEO"] : ["IMAGE", "VIDEO"]),
    [assetTypesSetting],
  );
  const fit = (widget.fit || "cover").toLowerCase();
  const anchorClass =
    fit === "contain"
      ? "relative block rounded-md overflow-hidden grid place-items-center mx-auto"
      : "relative block rounded-md overflow-hidden aspect-video grid place-items-center mx-auto";
  const imgFitClass =
    fit === "contain"
      ? "w-auto h-auto max-w-full max-h-64 object-contain"
      : "w-full h-full object-cover";

  const [state, setState] = useState({ loading: true, error: "", item: null, label: "" });

  useEffect(() => {
    let mounted = true;
    async function runOnce() {
      try {
        setState((s) => ({ ...s, loading: true, error: "" }));

        const url = formatProxyUrl(widget, "searchFavorites");
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        const resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isFavorite: true, order: "desc", types }),
          credentials: "omit",
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (!resp.ok) throw new Error(`Immich API ${resp.status}`);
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

        let chosen = null;
        if (assets && assets.length > 0) {
          chosen = assets[Math.floor(Math.random() * assets.length)];
        }

        const label = formatDateLabel(coalesceDate(chosen));
        if (!mounted) return;
        setState({ loading: false, error: "", item: chosen, label });
      } catch (e) {
        if (!mounted) return;
        setState({ loading: false, error: String(e?.message || e), item: null, label: "" });
      }
    }

    runOnce();
    const id = setInterval(runOnce, Math.max(5, ttl) * 1000);
    return () => { mounted = false; clearInterval(id); };
  }, [widget, ttl, types]);

  const { loading, error, item, label } = state;

  return (
    <Container service={service}>
      {error && <div className="text-xs text-red-400">{error}</div>}
      {!error && loading && <div className="text-xs text-slate-400">Loading…</div>}
      {!error && !loading && !item && <div className="text-xs text-slate-400">No favorite found</div>}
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
              alt={label || "Favorite"}
              src={`/api/services/proxy?${new URLSearchParams({
                group: String(widget.service_group),
                service: String(widget.service_name),
                index: String(widget.index ?? 0),
                endpoint: "assetThumb",
                segments: JSON.stringify({ id: item.id }),
              }).toString()}`}
            />
            <div className="pointer-events-none absolute left-1.5 bottom-1.5 bg-black/60 text-white rounded-full px-2 py-0.5 text-[10px]">
              {label}
            </div>
          </a>
        </div>
      )}
    </Container>
  );
}


