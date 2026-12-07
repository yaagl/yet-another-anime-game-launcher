import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  type JSXElement,
} from "solid-js";
import { Skeleton } from "@hope-ui/solid";
import type { ChannelClient } from "../../../channel-client";
import type { HoyoConnectSocialMedia } from "../../../clients/mhy/launcher-info";
import { GameBanner } from "../../components/game-banner";
import { open } from "@platform/neutralino";
import "./mhy.css";

const BANNER_INTERVAL_MS = 10000;
const HIDDEN_SOCIAL_MEDIA_TITLE = "启动器常见问题答疑";

export const launcherFeedLabels = {
  feed: "公告和社交媒体",
  social: "社交媒体",
  qr: "二维码",
  activity: "活动入口",
  board: "公告板",
  previous: "上一张 Banner",
  next: "下一张 Banner",
  select: "Banner 切换",
  banner: (index: number) => `第 ${index + 1} 张 Banner`,
};

function openLink(link: string | undefined) {
  if (!link) return;
  void open(link);
}

function getSocialLink(social: HoyoConnectSocialMedia) {
  return (
    social.links.find(link => link.link)?.link || social.icon.link || undefined
  );
}

function getSocialTitle(social: HoyoConnectSocialMedia) {
  return (
    social.links.find(link => link.link)?.title ||
    social.qr_desc ||
    social.red_dot_content
  );
}

export function MhyClientView(props: {
  client: ChannelClient;
  channelName?: string;
  detailedFeed?: {
    toolbar: JSXElement;
    empty: JSXElement;
    labels: typeof launcherFeedLabels;
    openLink: (link: string | undefined) => void;
  };
}) {
  const labels = () => props.detailedFeed?.labels ?? launcherFeedLabels;
  const openPageLink = (link: string | undefined) =>
    (props.detailedFeed?.openLink ?? openLink)(link);
  const launcherIconButtons = createMemo(
    () => props.client.uiContent.launcherIconButtons ?? []
  );
  const launcherIconButton = createMemo(() => launcherIconButtons()[0]);
  const banners = createMemo(() => props.client.uiContent.banners ?? []);
  const posts = createMemo(() => props.client.uiContent.posts ?? []);
  const socialMedia = createMemo(() =>
    (props.client.uiContent.social_media_list ?? []).filter(social => {
      const hasHiddenLink = social.links.some(
        link => link.title === HIDDEN_SOCIAL_MEDIA_TITLE
      );
      const hasSocialLink = Boolean(getSocialLink(social));
      const hasQrImage = Boolean(social.qr_image?.url);
      return !hasHiddenLink && (hasSocialLink || hasQrImage);
    })
  );
  const [bannerIndex, setBannerIndex] = createSignal(0);
  const [launcherIconHovered, setLauncherIconHovered] = createSignal(false);
  const [activeQr, setActiveQr] = createSignal<string>();

  createEffect(() => {
    const count = banners().length;
    if (count === 0) {
      setBannerIndex(0);
    } else if (bannerIndex() >= count) {
      setBannerIndex(0);
    }
  });

  createEffect(() => {
    if (banners().length < 2) return;
    const timer = window.setInterval(() => {
      setBannerIndex(index => (index + 1) % banners().length);
    }, BANNER_INTERVAL_MS);
    onCleanup(() => window.clearInterval(timer));
  });

  const currentBanner = createMemo(() => banners()[bannerIndex()]);
  const bannerFallbackLabel = () =>
    props.client.uiContent.channelName ?? props.channelName ?? "";
  const recentPosts = createMemo(() =>
    props.detailedFeed ? posts() : posts().slice(0, 3)
  );
  const contentPending = createMemo(
    () => props.client.uiContent.launcherContentLoaded === false
  );
  const hasContent = createMemo(
    () =>
      launcherIconButtons().length > 0 ||
      banners().length > 0 ||
      recentPosts().length > 0 ||
      socialMedia().length > 0
  );

  function moveBanner(offset: number) {
    const count = banners().length;
    if (count < 2) return;
    setBannerIndex(index => (index + offset + count) % count);
  }

  return (
    <Show
      when={
        props.detailedFeed ||
        ((hasContent() || contentPending()) &&
          !props.client.uiContent.channelName)
      }
    >
      <div
        classList={{
          "hyp-mhy-content": true,
          "hyp-mhy-detailed-feed": Boolean(props.detailedFeed),
        }}
        aria-label={labels().feed}
      >
        <Show when={socialMedia().length > 0}>
          <aside class="hyp-mhy-social" aria-label={labels().social}>
            <For each={socialMedia()}>
              {social => {
                const socialLink = () => getSocialLink(social);
                const socialTitle = () => {
                  const title = getSocialTitle(social);
                  if (title || !props.detailedFeed) {
                    return title || labels().social;
                  }
                  return (
                    socialLink()?.match(/^https?:\/\/(?:www\.)?([^/]+)/)?.[1] ??
                    labels().social
                  );
                };
                const togglesQr = () =>
                  Boolean(
                    props.detailedFeed && !socialLink() && social.qr_image?.url
                  );
                const qrOpen = () => activeQr() === social.id;
                return (
                  <div
                    class="hyp-mhy-social-item-wrap"
                    data-qr-open={togglesQr() ? qrOpen() : undefined}
                  >
                    <Show when={social.qr_image?.url}>
                      <div
                        class="hyp-mhy-qr-popover"
                        role="tooltip"
                        aria-label={social.qr_desc || labels().qr}
                        aria-hidden={togglesQr() ? !qrOpen() : undefined}
                      >
                        <img
                          src={social.qr_image!.url}
                          alt={social.qr_desc || labels().qr}
                          loading="lazy"
                          decoding="async"
                        />
                        <Show when={social.qr_desc}>
                          <span>{social.qr_desc}</span>
                        </Show>
                      </div>
                    </Show>
                    <button
                      type="button"
                      class="hyp-mhy-social-item"
                      aria-label={socialTitle()}
                      title={socialTitle()}
                      aria-expanded={togglesQr() ? qrOpen() : undefined}
                      onClick={() => {
                        if (togglesQr()) {
                          setActiveQr(qrOpen() ? undefined : social.id);
                        } else {
                          openPageLink(socialLink());
                        }
                      }}
                    >
                      <img
                        src={social.icon.url}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <Show when={social.enable_red_dot}>
                        <span class="hyp-mhy-social-dot" aria-hidden="true" />
                      </Show>
                    </button>
                  </div>
                );
              }}
            </For>
          </aside>
        </Show>

        <div class="hyp-mhy-board-stack">
          <Show when={launcherIconButton()}>
            {iconButton => {
              const imageUrl = () =>
                launcherIconHovered() && iconButton().hover_url
                  ? iconButton().hover_url!
                  : iconButton().url;
              return (
                <button
                  type="button"
                  class="hyp-mhy-icon-button"
                  aria-label={labels().activity}
                  title={labels().activity}
                  onClick={() => openPageLink(iconButton().link)}
                  onMouseEnter={() => setLauncherIconHovered(true)}
                  onMouseLeave={() => setLauncherIconHovered(false)}
                  onFocus={() => setLauncherIconHovered(true)}
                  onBlur={() => setLauncherIconHovered(false)}
                  disabled={!iconButton().link}
                >
                  <img src={imageUrl()} alt="" />
                </button>
              );
            }}
          </Show>

          {props.detailedFeed?.toolbar}
          <section class="hyp-mhy-board" aria-label={labels().board}>
            <Show
              when={currentBanner()}
              fallback={
                <Show when={contentPending()}>
                  <div class="hyp-mhy-banner-wrap">
                    <Skeleton class="hyp-mhy-banner-skeleton" />
                  </div>
                </Show>
              }
            >
              {banner => (
                <div class="hyp-mhy-banner-wrap">
                  <button
                    type="button"
                    class="hyp-mhy-banner"
                    onClick={() => openPageLink(banner().image.link)}
                    disabled={!banner().image.link}
                  >
                    <GameBanner
                      src={banner().image.url}
                      label={bannerFallbackLabel()}
                      loading={bannerIndex() === 0 ? "eager" : "lazy"}
                    />
                  </button>
                  <Show when={banners().length > 1}>
                    <div class="hyp-mhy-banner-arrows" aria-hidden="false">
                      <button
                        type="button"
                        aria-label={labels().previous}
                        onClick={() => moveBanner(-1)}
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        aria-label={labels().next}
                        onClick={() => moveBanner(1)}
                      >
                        ›
                      </button>
                    </div>
                    <div
                      class="hyp-mhy-banner-dots"
                      aria-label={labels().select}
                    >
                      <For each={banners()}>
                        {(_, index) => (
                          <button
                            type="button"
                            classList={{
                              "hyp-mhy-banner-dot": true,
                              active: bannerIndex() === index(),
                            }}
                            aria-label={labels().banner(index())}
                            aria-pressed={bannerIndex() === index()}
                            onClick={() => setBannerIndex(index())}
                          />
                        )}
                      </For>
                    </div>
                  </Show>
                </div>
              )}
            </Show>

            <Show when={recentPosts().length > 0 || contentPending()}>
              <div class="hyp-mhy-posts">
                <Show
                  when={recentPosts().length > 0}
                  fallback={
                    <For each={[0, 1, 2]}>
                      {_ => (
                        <div class="hyp-mhy-post hyp-mhy-post-skeleton">
                          <Skeleton class="hyp-mhy-post-title-skeleton" />
                          <Skeleton class="hyp-mhy-post-date-skeleton" />
                        </div>
                      )}
                    </For>
                  }
                >
                  <For each={recentPosts()}>
                    {post => (
                      <button
                        type="button"
                        class="hyp-mhy-post"
                        onClick={() => openPageLink(post.link)}
                        disabled={!post.link}
                      >
                        <span>{post.title}</span>
                        <time>{post.date}</time>
                      </button>
                    )}
                  </For>
                </Show>
              </div>
            </Show>
            <Show
              when={
                !currentBanner() && !recentPosts().length && !contentPending()
              }
            >
              {props.detailedFeed?.empty}
            </Show>
          </section>
        </div>
      </div>
    </Show>
  );
}
