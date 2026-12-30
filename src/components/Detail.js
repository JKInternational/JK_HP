import React from "react";
import axios from "axios";

import ShareBtns from "./ShareBtns.js";
import "./Detail.css";
import withRouter from "./util.js";

class Detail extends React.Component {
  constructor(props) {
    super(props);
  }

  state = {
    data: {},
    error: null,
    showAllImages: false, // "더보기"를 누르기 전에는 첫 번째 상세 이미지만 불러온다
    hasReviewVideo: false, // 이 모델명의 리뷰 영상이 있을 때만 버튼 표시
  };

  componentDidMount = async () => {
    try {
      const response = await axios.get(
        "https://api.jkintl.co.kr/api/items/" +
          String(this.props.params.id) +
          "?populate=*",
      );
      this.setState({ data: response });
      // 이 모델명과 정확히 일치하는 keywords를 가진 리뷰 영상이 있는지 확인
      this.checkReviewVideo(
        response.data.data && response.data.data.attributes.name,
      );
    } catch (error) {
      this.setState({ error });
    }
    if (!this.state.data.data || this.state.error) {
      alert("페이지 주소가 잘못되었습니다.");
      this.props.navigate(-1);
    }
  };

  // 영상 keywords를 쉼표로 나눈 단어 중 하나가 모델명과 정확히 일치할 때만
  // "리뷰 영상 보러가기" 버튼을 보여준다. (TSD-16BL과 TSD-16BL-B 구분)
  checkReviewVideo = async (modelName) => {
    if (!modelName) return;
    try {
      const response = await axios.get(
        "https://api.jkintl.co.kr/api/movies?pagination[limit]=-1&fields[0]=keywords",
      );
      const target = modelName.trim().toLowerCase();
      const hasReviewVideo = response.data.data.some((movie) =>
        (movie.attributes.keywords || "")
          .split(",")
          .some((word) => word.trim().toLowerCase() === target),
      );
      this.setState({ hasReviewVideo });
    } catch (error) {
      // 영상 목록을 못 불러와도 상세페이지는 그대로 보여준다
      console.error("Error fetching movies: ", error);
    }
  };

  handleShowMore = () => {
    this.setState({ showAllImages: true });
  };

  // 상세페이지 이미지 출력.
  // 이미지가 2장 이상이면 처음에는 첫 번째 이미지만 보여주고,
  // "더보기"를 눌렀을 때 나머지 이미지를 불러온다. (이미지가 1장이면 버튼 없음)
  renderDetailImages = () => {
    const itemData = this.state.data.data && this.state.data.data.data;
    const images =
      itemData &&
      itemData.attributes.detailImage &&
      itemData.attributes.detailImage.data;
    if (!images || !images.length) return "";

    const { showAllImages } = this.state;
    const hasMore = images.length > 1 && !showAllImages;
    const visibleImages = showAllImages ? images : images.slice(0, 1);

    const makeImg = (item, index) => (
      <img
        key={item.id}
        className="bottomImg"
        src={"https://api.jkintl.co.kr" + item.attributes.url}
        width={item.attributes.width || undefined}
        height={item.attributes.height || undefined}
        loading={index >= 2 ? "lazy" : undefined}
        decoding="async"
        alt=""
      />
    );

    return (
      <div className="bottomImgList">
        {visibleImages.map((item, index) =>
          index === 0 ? (
            <div className="bottomImgBox" key={item.id}>
              {makeImg(item, index)}
              {hasMore ? (
                <>
                  <div className="bottomImgFade" />
                  <button
                    type="button"
                    className="moreBtn"
                    onClick={this.handleShowMore}
                  >
                    더보기
                  </button>
                </>
              ) : (
                ""
              )}
            </div>
          ) : (
            makeImg(item, index)
          ),
        )}
      </div>
    );
  };

  render() {
    // if(this.state.data.data) {
    //   console.log(this.state.data.data.data.attributes.detailImage);
    //   }

    //   if(this.state.data.data) {
    //     console.log(this.state.data.data.data.attributes.mainImage);
    //     }

    //     if(this.state.data.data) {
    //       console.log(this.state.data.data);
    //       }

    return (
      <>
        <div className="Detail">
          <ul className="topContainer">
            <li>
              <ul className="topLeft">
                <li id="topImgLi">
                  <img
                    className="topImg"
                    src={
                      this.state.data.data &&
                      this.state.data.data.data.attributes.mainImage.data
                        ? "https://api.jkintl.co.kr" +
                          this.state.data.data.data.attributes.mainImage.data
                            .attributes.url
                        : ""
                    }
                  />
                </li>
                <li>
                  <ShareBtns itemInfo={this.state.data.data || {}} />
                </li>
                <li>
                  {this.state.data.data &&
                  this.state.data.data.data.attributes.Spec &&
                  this.state.data.data.data.attributes.Spec.map ? (
                    <button className="spec">
                      <h3>제품사양</h3>
                    </button>
                  ) : (
                    ""
                  )}
                </li>
                <li>
                  <table>
                    <tbody>
                      {this.state.data.data &&
                      this.state.data.data.data.attributes.Spec &&
                      this.state.data.data.data.attributes.Spec.map
                        ? this.state.data.data.data.attributes.Spec.map(
                            (item) => {
                              return (
                                <tr>
                                  <th>
                                    <h4>{item[0]}</h4>
                                  </th>
                                  <td>
                                    <h4>{item[1]}</h4>
                                  </td>
                                </tr>
                              );
                            },
                          )
                        : ""}
                    </tbody>
                  </table>
                </li>
                <li>
                  <button className="spec">
                    <h3>제품이미지</h3>
                  </button>
                </li>
              </ul>
            </li>
            <li>
              <ul className="topRight">
                <li>
                  <h1>
                    {this.state.data.data
                      ? this.state.data.data.data.attributes.name
                      : ""}
                  </h1>
                </li>
                <hr id="topLine" />
                <li>
                  <h3>
                    {this.state.data.data
                      ? this.state.data.data.data.attributes.description
                      : ""}
                  </h3>
                </li>
                {this.state.hasReviewVideo ? (
                  <li className="reviewVideoLi">
                    <style>{`
                      .reviewVideoLi { margin: 6px 0 24px; }
                      .reviewVideoBtn {
                        padding: 8px;
                        background: #f0f0f0;
                        border: 0;
                        border-radius: 8px;
                        color: #444;
                        font-family: inherit;
                        font-size: 14px;
                        font-weight: 500;
                        white-space: nowrap;
                        cursor: pointer;
                        transition: background 0.2s ease, color 0.2s ease;
                      }
                      .reviewVideoBtn:hover,
                      .reviewVideoBtn:active {
                        background: #444;
                        color: #fff;
                        font-weight: bold;
                      }
                    `}</style>
                    <button
                      type="button"
                      className="reviewVideoBtn"
                      onClick={() =>
                        this.props.navigate(
                          "/movie?q=" +
                            encodeURIComponent(
                              this.state.data.data.data.attributes.name,
                            ),
                        )
                      }
                    >
                      <svg
                        width="22"
                        height="16"
                        viewBox="0 0 28 20"
                        aria-hidden="true"
                        style={{
                          marginRight: "6px",
                          verticalAlign: "-3px",
                          flexShrink: 0,
                        }}
                      >
                        <rect width="28" height="20" rx="5" fill="#ff0000" />
                        <path d="M11 5.5v9l8-4.5z" fill="#fff" />
                      </svg>
                      리뷰 영상 보러가기
                    </button>
                  </li>
                ) : (
                  ""
                )}
              </ul>
            </li>
          </ul>
          {/* <img className='bottomImg' src={ this.state.data.data && this.state.data.data.data.attributes.detailImage.data ?
                    "https://api.jkintl.co.kr" + this.state.data.data.data.attributes.detailImage.data[0].attributes.url : ""  } />
          <img className='bottomImg' src={ this.state.data.data && this.state.data.data.data.attributes.detailImage.data ?
                    "https://api.jkintl.co.kr" + this.state.data.data.data.attributes.detailImage.data[1].attributes.url : ""  } /> */}

          {this.renderDetailImages()}
        </div>
      </>
    );
  }
}

export default withRouter(Detail);
