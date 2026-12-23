import React from "react";
import { Link } from "react-router-dom";
import formatTags from "./formatTags";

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
          <p className="mainCardTag">{formatTags(attributes.mainDescription)}</p>
          <p className="mainCardName">{attributes.name}</p>
        </li>
      </Link>
    </ul>
  );
};

export default ProductCard;
