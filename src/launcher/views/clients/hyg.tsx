import { Show } from "solid-js";
import type { ChannelClient } from "../../../channel-client";
import type { Locale } from "@locale";
import { open } from "@platform/neutralino";
import { launcherFeedLabels, MhyClientView } from "./mhy";
import "./hyg.css";

const pageText = {
  en: {
    settings: "Game settings",
    website: "Official site",
    unavailable: "Game news is currently unavailable.",
    labels: {
      feed: "Game news and official channels",
      social: "Official channels",
      qr: "QR code",
      activity: "Featured event",
      board: "Game news",
      previous: "Previous banner",
      next: "Next banner",
      select: "Select a banner",
      banner: (index: number) => `Banner ${index + 1}`,
    },
  },
  zh_cn: {
    settings: "游戏设置",
    website: "官方网站",
    unavailable: "暂时无法获取游戏资讯。",
    labels: launcherFeedLabels,
  },
};

function webUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    // The publisher may omit an external destination.
  }
}

function openWebLink(value: string | undefined) {
  const url = webUrl(value);
  if (url) void open(url);
}

export function HygClientView(props: {
  client: ChannelClient;
  language: Locale["currentLanguage"];
  title: string;
  region: string;
  onOpenSettings: () => void;
}) {
  const text = () =>
    props.language === "zh_cn" ? pageText.zh_cn : pageText.en;
  return (
    <MhyClientView
      client={props.client}
      channelName={props.title}
      detailedFeed={{
        labels: text().labels,
        openLink: openWebLink,
        empty: (
          <p class="hyp-hyg-status" role="status">
            {text().unavailable}
          </p>
        ),
        toolbar: (
          <header class="hyp-hyg-toolbar">
            <h1 title={props.title}>{props.title}</h1>
            <span class="hyp-hyg-alpha" title={props.region}>
              Alpha
            </span>
            <div class="hyp-hyg-actions">
              <Show when={webUrl(props.client.uiContent.url)}>
                {url => (
                  <button type="button" onClick={() => openWebLink(url())}>
                    {text().website}
                  </button>
                )}
              </Show>
              <button type="button" onClick={() => props.onOpenSettings()}>
                {text().settings}
              </button>
            </div>
          </header>
        ),
      }}
    />
  );
}
