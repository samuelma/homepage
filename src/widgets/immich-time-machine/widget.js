import immichTimeMachineProxy from "./proxy";

const widget = {
  api: "{url}/api/{endpoint}",
  proxyHandler: immichTimeMachineProxy,
  mappings: {
    searchMetadata: {
      method: "POST",
      endpoint: "search/metadata",
      headers: { "content-type": "application/json" },
      params: ["takenAfter", "takenBefore", "types"],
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


