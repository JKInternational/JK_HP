import React, { Component } from "react";
import axios from "axios";
import VideoThumb from "./VideoThumb";
import youtube_logo from "./imgs/youtube_logo.png";
import "./Movie.css";

const PAGE_SIZE = 10; // 한 화면에 보여줄 영상 수

// section 값(Strapi)과 화면에 보이는 탭 이름
const TABS = [
  { key: "power", label: "전동공구" },
  { key: "comp", label: "컴프레서" },
  { key: "etc", label: "기타" },
];

// power, comp 가 아닌 값(비어 있거나 etc 등)은 모두 "기타" 탭으로 모은다.
const tabOf = (movie) => {
  const section = movie.attributes.section;
  return section === "power" || section === "comp" ? section : "etc";
};

// 페이지 번호 목록 (많을 때는 처음, 현재 주변, 마지막만 보여준다)
const buildPages = (page, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
};

class Movie extends Component {
  state = {
    movies: [],
    loaded: false,
    error: false,
    activeTab: "power",
    page: 1,
    playingVideoId: null, // 지금 재생 중인 영상 (한 번에 1개만)
  };

  tabsRef = React.createRef();

  componentDidMount() {
    axios
      .get(
        "https://api.jkintl.co.kr/api/movies?populate=&pagination[limit]=-1"
      )
      .then((response) => {
        const movies = response.data.data;

        // 영상이 있는 첫 번째 탭을 먼저 보여준다 (전동공구가 비어 있을 때 대비)
        const firstTab = TABS.find((tab) =>
          movies.some((movie) => tabOf(movie) === tab.key)
        );

        this.setState({
          movies,
          loaded: true,
          activeTab: firstTab ? firstTab.key : "power",
        });
      })
      .catch((error) => {
        console.error("Error fetching movies: ", error);
        this.setState({ loaded: true, error: true });
      });
  }

  selectTab = (key) => {
    if (key === this.state.activeTab) return;
    this.setState({ activeTab: key, page: 1, playingVideoId: null });
  };

  goToPage = (page) => {
    this.setState({ page, playingVideoId: null }, () => {
      // 페이지를 넘기면 목록 맨 위(탭 위치)로 올려준다
      const el = this.tabsRef.current;
      if (el) {
        const top = el.getBoundingClientRect().top + window.pageYOffset - 24;
        window.scrollTo({ top, behavior: "smooth" });
      }
    });
  };

  playVideo = (videoId) => {
    this.setState({ playingVideoId: videoId });
  };

  render() {
    const { movies, loaded, error, activeTab, page, playingVideoId } =
      this.state;

    // 선택한 탭의 영상만 골라서 최신순(new 값이 큰 순서)으로 정렬
    const tabMovies = movies
      .filter((movie) => tabOf(movie) === activeTab)
      .sort(
        (a, b) =>
          (parseInt(b.attributes.new, 10) || 0) -
          (parseInt(a.attributes.new, 10) || 0)
      );

    const totalPages = Math.max(1, Math.ceil(tabMovies.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageMovies = tabMovies.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE
    );

    return (
      <div className="Movie">
        <div className="container">
          <div className="innerContainer1">
            <div className="category">
              <span>Home</span>
              <span>></span>
              <span>제품리뷰</span>
              <span>></span>
              <span>동영상리뷰</span>
            </div>
            <p>
              <h1>동영상리뷰</h1>
            </p>
            <div id="line" />
          </div>
        </div>

        <div className="fix_width">
          <div className="movieWrap">
            <div className="movieTabs" role="tablist" ref={this.tabsRef}>
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={
                    "movieTab" + (activeTab === tab.key ? " active" : "")
                  }
                  onClick={() => this.selectTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {error ? (
              <p className="movieEmpty">영상을 불러오지 못했습니다.</p>
            ) : loaded && tabMovies.length === 0 ? (
              <p className="movieEmpty">등록된 영상이 없습니다.</p>
            ) : (
              <ul className="movieGrid">
                {pageMovies.map((movie) => (
                  <li key={movie.id} className="movieItem">
                    <VideoThumb
                      size="fill"
                      videoId={movie.attributes.video_id}
                      title={movie.attributes.title}
                      playing={playingVideoId === movie.attributes.video_id}
                      onPlay={this.playVideo}
                    />
                    <div className="movieTitle">
                      <img
                        className="ytb_logo"
                        src={youtube_logo}
                        alt="YouTube Logo"
                      />
                      <h4>{movie.attributes.title}</h4>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {totalPages > 1 ? (
              <nav className="moviePager" aria-label="페이지 선택">
                <button
                  type="button"
                  className="pgArrow prev"
                  aria-label="이전 페이지"
                  disabled={currentPage === 1}
                  onClick={() => this.goToPage(currentPage - 1)}
                />
                {buildPages(currentPage, totalPages).map((n, i) =>
                  n === "..." ? (
                    <span key={"dots" + i} className="pgDots">
                      ...
                    </span>
                  ) : (
                    <button
                      key={n}
                      type="button"
                      className={"pgNum" + (n === currentPage ? " on" : "")}
                      aria-current={n === currentPage ? "page" : undefined}
                      onClick={() => this.goToPage(n)}
                    >
                      {n}
                    </button>
                  )
                )}
                <button
                  type="button"
                  className="pgArrow next"
                  aria-label="다음 페이지"
                  disabled={currentPage === totalPages}
                  onClick={() => this.goToPage(currentPage + 1)}
                />
              </nav>
            ) : (
              <div className="moviePagerSpace" />
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default Movie;
