const adapter = window.adapterData;
const root = "data/safelibero-acwm/";
if (adapter) {
  const body = document.querySelector("#adapter-rounds");
  adapter.rounds.forEach(r => {
    const row = body.insertRow();
    for (const cell of [
      r.steps, r.eef_error_mm.toFixed(1), r.wrist_mae_255.toFixed(1),
      r.policy.imagined_action_delta.translation_mae.toFixed(3),
      r.policy.external_only_delta.translation_mae.toFixed(3),
      r.policy.wrist_only_delta.translation_mae.toFixed(3),
      r.policy.frozen_wrist_delta.translation_mae.toFixed(3),
      r.policy.imagined_action_delta.gripper_sign_matches.toFixed(2) + "/5",
    ]) row.insertCell().textContent = cell;
  });
  const select = document.querySelector("#adapter-case");
  const video = document.querySelector("#adapter-video");
  adapter.cases.forEach((c, i) => select.add(new Option(
    "Level " + c.level + " · 初态 " + c.episode + " · " + c.route + " · 种子 " + c.seed, i)));
  function show() {
    const {video: name} = adapter.cases[Number(select.value)];
    video.src = root + "adapter-videos/" + name;
  }
  select.addEventListener("change", show);
  show();
}
