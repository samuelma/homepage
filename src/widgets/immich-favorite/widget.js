import immichTimeMachineProxy from "../immich-time-machine/proxy";

const widget = {
  api: "{url}/api/{endpoint}",
  proxyHandler: immichTimeMachineProxy,
  mappings: {
    searchFavorites: {
      method: "POST",
      endpoint: "search/metadata",
      headers: { "content-type": "application/json" },
      // Body is forwarded as-is from component; required fields are in request body
    },
    assetThumb: {
      method: "GET",
      endpoint: "assets/{id}/thumbnail",
      segments: ["id"],
    },
    assetLink: {
      method: "GET",
      endpoint: "assetLink",
      segments: ["id"],
    },
  },
};

export default widget;


