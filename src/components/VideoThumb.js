import React, { useState } from "react";

// 메인 HOT VIDEO 용 영상 컴포넌트.
// 처음에는 유튜브 썸네일 이미지만 불러오고, 클릭했을 때만 유튜브 플레이어(iframe)를 만든다.
// size: "large"(첫 번째 큰 영상) | "small"(오른쪽 작은 영상)
const VideoThumb = ({ videoId, title, size = "small", playing, onPlay }) => {
  const [useFallback, setUseFallback] = useState(false);
  const sizeClass =
    size === "fill" ? "hvFill" : size === "large" ? "hvLarge" : "hvSmall";

  if (playing) {
    return (
      <div className={"hvThumb " + sizeClass}>
        <iframe
          src={"https://www.youtube.com/embed/" + videoId + "?autoplay=1&rel=0"}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  // 큰 영상은 고화질 썸네일(maxresdefault)을 먼저 쓰고, 없는 영상이면 hqdefault 로 대체한다.
  // 작은 영상은 16:9 썸네일(mqdefault)이면 충분하다.
  let quality = "mqdefault";
  if (size === "large") {
    quality = useFallback ? "hqdefault" : "maxresdefault";
  }

  return (
    <button
      type="button"
      className={"hvThumb " + sizeClass}
      onClick={() => onPlay(videoId)}
      aria-label={(title ? title + " " : "") + "영상 재생"}
    >
      <img
        className="hvThumbImg"
        src={"https://img.youtube.com/vi/" + videoId + "/" + quality + ".jpg"}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setUseFallback(true)}
        onLoad={(e) => {
          // 일부 영상은 고화질 썸네일이 없을 때 아주 작은 기본 이미지를 돌려준다.
          if (e.target.naturalWidth <= 120) setUseFallback(true);
        }}
      />
      <span className="hvPlayBtn" aria-hidden="true" />
    </button>
  );
};

export default VideoThumb;
