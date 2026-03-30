const bufferedEvents = [];

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "RECORDER_EVENT") {
    return;
  }

  bufferedEvents.push({
    tabId: sender.tab?.id,
    ...message
  });

  sendResponse({ ok: true, buffered: bufferedEvents.length });
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "tag-placeholder",
    title: "Tag as placeholder",
    contexts: ["editable"]
  });
});
