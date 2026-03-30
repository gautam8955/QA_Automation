const eventTypes = ["click", "input", "change", "submit"];

function inferSelector(target) {
  if (!(target instanceof Element)) return null;
  if (target.dataset.testid) return { strategy: "data-testid", value: target.dataset.testid };
  const aria = target.getAttribute("aria-label");
  if (aria) return { strategy: "aria-label", value: aria };
  if (target.id) return { strategy: "id", value: target.id };
  const name = target.getAttribute("name");
  if (name) return { strategy: "name", value: name };
  return { strategy: "css", value: target.tagName.toLowerCase() };
}

for (const eventType of eventTypes) {
  document.addEventListener(
    eventType,
    (event) => {
      const selector = inferSelector(event.target);
      chrome.runtime.sendMessage({
        type: "RECORDER_EVENT",
        eventType,
        selector,
        value: event.target && "value" in event.target ? event.target.value : undefined,
        timestamp: Date.now()
      });
    },
    true
  );
}
