const dataset = window.safeLiberoBridges;
const snapshots = document.querySelector("#snapshot");
const seeds = document.querySelector("#seed");
const replayList = document.querySelector("#replays");
const prefix = "data/safelibero-bridges/";
const mm = value => (value * 1000).toFixed(1) + " mm";

function fillSummary() {
  const table = document.querySelector("#summary");
  for (const [label, data] of [
    ["Level I", dataset.by_level.I],
    ["Level II", dataset.by_level.II],
    ["合计", dataset.total],
    ["候选净空均为正", dataset.positive_sampled_clearance],
  ]) {
    const row = table.insertRow();
    const fraction = n => data.eligible ? n + "/" + data.eligible : "–";
    for (const value of [
      label, data.eligible + "/" + data.attempted, fraction(data.mixed_evaluation_seed),
      fraction(data.mixed_both_seeds), fraction(data.success.shortest), fraction(data.success.clearance),
      fraction(data.success.seed0), fraction(data.success.oracle),
    ]) row.insertCell().textContent = value;
  }
}

function show() {
  const data = dataset.cases[Number(snapshots.value)];
  const seed = seeds.value;
  const detail = "Level " + data.level + "，官方初态 " + data.episode + "，障碍 " + data.obstacle
    + "，触发于第 " + data.trigger + " 步，原动作在第 " + data.first_contact_action + " 步发生接触（从 0 计）。";
  document.querySelector("#case-detail").textContent = detail;
  replayList.replaceChildren();
  for (const route of data.routes) {
    const run = route.trials[seed];
    const tags = Object.entries({shortest: "最短路径", clearance: "最大净空", seed0: "种子 0 选中"})
      .filter(([rule]) => data.selected_ids[rule] === route.id).map(([,label]) => label);
    const figure = document.createElement("figure");
    const title = document.createElement("h3");
    title.textContent = [route.id, ...tags].join(" · ");
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = prefix + run.path + "/replay.mp4";
    const caption = document.createElement("figcaption");
    const outcome = run.contact_free_success ? "无接触完成" : run.task_success ? "带接触完成" : "任务未完成";
    caption.textContent = outcome + " · 净空 " + mm(route.clearance_m) + " · 路径 " + mm(route.length_m)
      + " · 约 " + (run.bridge_steps / 20).toFixed(2) + " 秒交回 π0.5 · 终点 ("
      + route.endpoint.map(mm).join(", ") + ")";
    const links = document.createElement("p");
    for (const [name, label] of [["result.json","结果"],["trace.json","动作"],["contacts.json","接触"]]) {
      const anchor = document.createElement("a");
      anchor.href = prefix + run.path + "/" + name;
      anchor.textContent = label;
      links.append(anchor, "　");
    }
    figure.append(title, video, caption, links);
    replayList.append(figure);
  }
}

if (dataset) {
  fillSummary();
  dataset.cases.forEach((data, i) => {
    snapshots.add(new Option("Level " + data.level + " · 初态 " + data.episode
      + (data.mixed ? " · 候选结果不同" : ""), i));
  });
  const firstMixed = dataset.cases.findIndex(data => data.mixed);
  snapshots.selectedIndex = Math.max(0, firstMixed);
  snapshots.addEventListener("change", show);
  seeds.addEventListener("change", show);
  show();
}
