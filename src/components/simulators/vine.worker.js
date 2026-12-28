import { getWineGraphModel, buildGraphForGroup } from "../../lib/wineGraph";

let groups;
self.onmessage = ({ data: { context, groupId } }) => {
  let graph, active;
  if (context) {
    const model = getWineGraphModel(context, groupId);
    groups = model.groups;
    active = model.activeGroup;
    graph = model.graph;
  } else {
    active = groups.find(group => group.id === groupId) ?? groups[0];
    graph = buildGraphForGroup(active);
  }
  const routes = [];
  function walk(node, path) {
    const { id, lines, output, type, depth, depthSpan, example } = node;
    const steps = [...path, { id, lines, output, type, depth, depthSpan, example }];
    if (!node.children.length) routes.push(steps);
    else node.children.forEach(child=>walk(child,steps));
  }
  graph.nodes[0].children.forEach(child=>walk(child,[]));
  self.postMessage({
    routes, id:active.id,
    groups:groups.map(group=>({value:group.id,names:group.cepages.map(item=>item.name)}))
  });
};
