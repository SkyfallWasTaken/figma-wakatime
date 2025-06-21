import WakaTime from "@/lib/wakatime";
import { i2bMessenger } from "@/lib/messaging/i2b-messaging";
import { log } from "@/lib/util";
import { wakaApiKey, apiUrl } from "@/lib/store";
import { get } from "svelte/store";

export default defineBackground(() => {
  log.info("Background script loaded");

  browser.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === "install") {
      chrome.tabs.create({
        url: "https://go.skyfall.dev/figma-onboard",
      });
    }
  });

  globalThis.addEventListener("error", onError);
  i2bMessenger.onMessage("error", async (message) => onError(message.data));

  const wakatime = new WakaTime(get(wakaApiKey)!, get(apiUrl)!);
  wakaApiKey.subscribe((value) => {
    if (value) {
      wakatime.apiKey = value;
    }
  });
  apiUrl.subscribe((value) => {
    if (value) {
      wakatime.apiUrl = value;
    }
  });
  i2bMessenger.onMessage("emitHeartbeat", async (message) => {
    wakatime.emitHeartbeat(message.data);
  });

  wakatime.startFlushingHeartbeats();
});

export function onError(error: ErrorEvent) {
  const errorMsg = `${error.type}: ${error.message} (at ${error.filename}:${error.lineno}:${error.colno})`;
  chrome.tabs.create({
    url: chrome.runtime.getURL(
      `error.html?error=${encodeURIComponent(errorMsg)}`
    ),
    active: true,
  });
}
