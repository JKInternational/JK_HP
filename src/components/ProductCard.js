import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import formatTags from "./formatTags";

// 리뷰 영상이 있는 모델명 목록. 카드가 많아도 API는 한 번만 불러온다.
let reviewModelNamesPromise = null;
const getReviewModelNames = () => {
  if (!reviewModelNamesPromise) {
    reviewModelNamesPromise = axios
      .get(
        "https://api.jkintl.co.kr/api/movies?pagination[limit]=-1&fields[0]=keywords",
      )
      .then((response) => {
        const modelNames = new Set();
        response.data.data.forEach((movie) => {
          (movie.attributes.keywords || "")
            .split(",")
            .forEach((word) => modelNames.add(word.trim().toLowerCase()));
        });
        return modelNames;
      })
      .catch(() => new Set()); // 실패해도 제품 목록은 그대로 보여준다
  }
  return reviewModelNamesPromise;
};

// 제품 카드. 메인, 브랜드/카테고리 페이지, 검색 결과에서 같이 쓴다.
// 모양을 바꾸려면 이 파일과 Main.css 의 .mainCard... 규칙만 고치면 된다.
const ProductCard = ({ item }) => {
  const attributes = item.attributes;
  const imageAttributes =
    attributes.indexImage &&
    attributes.indexImage.data &&
    attributes.indexImage.data.attributes;

  // 중간 크기 이미지(medium)가 있으면 그것을, 없으면 원본을 쓴다.
  const imageUrl =
    imageAttributes &&
    ((imageAttributes.formats &&
      imageAttributes.formats.medium &&
      imageAttributes.formats.medium.url) ||
      imageAttributes.url);

  // 이 모델명과 정확히 일치하는 keywords를 가진 리뷰 영상이 있으면
  // 모델명 줄 오른쪽 끝에 유튜브 아이콘을 표시한다. (표시용, 클릭 기능 없음)
  const [hasReviewVideo, setHasReviewVideo] = useState(false);
  useEffect(() => {
    let alive = true;
    getReviewModelNames().then((modelNames) => {
      if (alive) {
        setHasReviewVideo(
          modelNames.has((attributes.name || "").trim().toLowerCase()),
        );
      }
    });
    return () => {
      alive = false;
    };
  }, [attributes.name]);

  return (
    <ul className="mainCardWrap">
      <Link to={"/detail/" + item.id} className="mainCardLink">
        <li className="mainCard">
          <div className="mainCardImgBox">
            {imageUrl ? (
              <img
                className="mainCardImg"
                src={"https://api.jkintl.co.kr" + imageUrl}
                loading="lazy"
                decoding="async"
                alt={attributes.name}
              />
            ) : (
              ""
            )}
          </div>
          <p className="mainCardTag">
            {formatTags(attributes.mainDescription)}
          </p>
          <p
            className="mainCardName"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
            }}
          >
            <span
              style={{
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {attributes.name}
            </span>
            {hasReviewVideo ? (
              <svg
                width="24"
                height="17"
                viewBox="0 0 28 20"
                role="img"
                aria-label="리뷰 영상 있음"
                style={{ flexShrink: 0 }}
              >
                <rect width="28" height="20" rx="5" fill="#ff0000" />
                <path d="M11 5.5v9l8-4.5z" fill="#fff" />
              </svg>
            ) : (
              ""
            )}
          </p>
        </li>
      </Link>
    </ul>
  );
};

export default ProductCard;
