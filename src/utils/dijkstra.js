import { PriorityQueue } from "./priorityQueue";

export const dijkstra = (graph, startNodeId, endNodeId) => {
  const distances = {};
  const previous = {};
  const pq = new PriorityQueue();

  // Initialize
  Object.keys(graph.nodes).forEach((nodeId) => {
    distances[nodeId] = Infinity;
    previous[nodeId] = null;
  });

  distances[startNodeId] = 0;
  pq.enqueue(startNodeId, 0);

  while (!pq.isEmpty()) {
    const { val: currentNodeId } = pq.dequeue();

    if (currentNodeId === endNodeId) {
      // Path found, reconstruct it
      const path = [];
      let current = endNodeId;
      while (current) {
        path.unshift(current);
        current = previous[current];
      }
      return {
        path, // Array of node IDs
        distance: distances[endNodeId],
      };
    }

    if (currentNodeId || distances[currentNodeId] !== Infinity) {
      const neighbors = graph.adjacencyList[currentNodeId] || [];

      for (let neighbor of neighbors) {
        // neighbor: { node: 'nodeId', weight: 10 }
        const cleanWeight =
          typeof neighbor.weight === "number"
            ? neighbor.weight
            : parseFloat(neighbor.weight);
        const candidateDist = distances[currentNodeId] + cleanWeight;

        if (candidateDist < distances[neighbor.node]) {
          distances[neighbor.node] = candidateDist;
          previous[neighbor.node] = currentNodeId;
          pq.enqueue(neighbor.node, candidateDist);
        }
      }
    }
  }

  return null; // No path found
};
