// Mock Graph Data for DNH Region
// Nodes represent intersections or key locations
// Edges represent roads with weights (distance in km)

export const dnhGraph = {
  nodes: {
    silvassa_hub: {
      id: "silvassa_hub",
      label: "Silvassa Hub",
      lat: 20.2762,
      lng: 73.0083,
    },
    daman_fort: {
      id: "daman_fort",
      label: "Daman Fort",
      lat: 20.4143,
      lng: 72.8324,
    },
    vapi_station: {
      id: "vapi_station",
      label: "Vapi Station",
      lat: 20.3708,
      lng: 72.9106,
    },
    bhilad_checkpost: {
      id: "bhilad_checkpost",
      label: "Bhilad Checkpost",
      lat: 20.2646,
      lng: 72.9304,
    },
    khanvel_resort: {
      id: "khanvel_resort",
      label: "Khanvel Resort",
      lat: 20.1345,
      lng: 73.0519,
    },
    dudhani_lake: {
      id: "dudhani_lake",
      label: "Dudhani Lake",
      lat: 20.0894,
      lng: 72.9992,
    },
    dadra_park: {
      id: "dadra_park",
      label: "Dadra Park",
      lat: 20.2974,
      lng: 72.9542,
    },
    // Intermediate nodes for realistic routing
    int_1: { id: "int_1", label: "Naroli Road", lat: 20.29, lng: 72.98 },
    int_2: { id: "int_2", label: "Rakholi", lat: 20.23, lng: 73.03 },
  },
  adjacencyList: {
    silvassa_hub: [
      { node: "dadra_park", weight: 8 },
      { node: "int_1", weight: 4 },
      { node: "int_2", weight: 6 },
    ],
    dadra_park: [
      { node: "silvassa_hub", weight: 8 },
      { node: "vapi_station", weight: 12 },
      { node: "bhilad_checkpost", weight: 10 },
    ],
    vapi_station: [
      { node: "dadra_park", weight: 12 },
      { node: "daman_fort", weight: 15 },
      { node: "bhilad_checkpost", weight: 14 },
    ],
    daman_fort: [{ node: "vapi_station", weight: 15 }],
    bhilad_checkpost: [
      { node: "dadra_park", weight: 10 },
      { node: "vapi_station", weight: 14 },
      { node: "int_1", weight: 7 },
    ],
    int_1: [
      { node: "silvassa_hub", weight: 4 },
      { node: "bhilad_checkpost", weight: 7 },
    ],
    int_2: [
      { node: "silvassa_hub", weight: 6 },
      { node: "khanvel_resort", weight: 18 },
    ],
    khanvel_resort: [
      { node: "int_2", weight: 18 },
      { node: "dudhani_lake", weight: 10 },
    ],
    dudhani_lake: [{ node: "khanvel_resort", weight: 10 }],
  },
};

// Helper to get coordinates for a path of node IDs
export const getPathCoordinates = (pathIds) => {
  return pathIds.map((id) => [dnhGraph.nodes[id].lat, dnhGraph.nodes[id].lng]);
};
