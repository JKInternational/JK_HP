import React, { Component } from "react";
import axios from "axios";
import VideoThumb from "./VideoThumb";
import youtube_logo from "./imgs/youtube_logo.png";
import "./Movie.css";
import withRouter from "./util.js";

const PAGE_SIZE = 10; // 한 화면에 보여줄 영상 수

// section 값(Strapi)과 화면에 보이는 탭 이름
const TABS = [
  { key: "all", label: "전체" },
  { key: "power", label: "전동공구" },
  { key: "comp", label: "컴프레서" },
  { key: "etc", label: "기타" },
];

// power, comp 가 아닌 값(비어 있거나 etc 등)은 모두 "기타" 탭으로 모은다.
const tabOf = (movie) => {
  const section = movie.attributes.section;
  return section === "power" || section === "comp" ? section : "etc";
};

// 검색 비교용 정규화: 대소문자, 띄어쓰기, 하이픈 차이를 무시한다.
// 예) "tdm max" 로 "TDM-MAX" 를 찾을 수 있다.
const normalize = (value) => (value || "").toLowerCase().replace(/[\s-]+/g, "");

// 제목과 keywords(Strapi) 중 하나라도 검색어를 포함하면 일치
const matchesSearch = (movie, query) => {
  const q = normalize(query);
  if (!q) return true;
  return (
    normalize(movie.attributes.title).includes(q) ||
    normalize(movie.attributes.keywords).includes(q)
  );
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
    activeTab: "all",
    // 상세페이지에서 /movie?q=모델명 으로 넘어오면 검색창에 자동으로 채운다
    searchQuery:
      new URLSearchParams(
        this.props.location ? this.props.location.search : "",
      ).get("q") || "",
    page: 1,
    playingVideoId: null, // 지금 재생 중인 영상 (한 번에 1개만)
    searchFocused: false,
    isMobile:
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 600px)").matches,
  };

  tabsRef = React.createRef();

  componentDidMount() {
    this.mobileQuery = window.matchMedia("(max-width: 600px)");
    this.onMobileChange = (event) => this.setState({ isMobile: event.matches });
    if (this.mobileQuery.addEventListener) {
      this.mobileQuery.addEventListener("change", this.onMobileChange);
    } else if (this.mobileQuery.addListener) {
      this.mobileQuery.addListener(this.onMobileChange);
    }
    axios
      .get("https://api.jkintl.co.kr/api/movies?populate=&pagination[limit]=-1")
      .then((response) => {
        this.setState({ movies: response.data.data, loaded: true });
      })
      .catch((error) => {
        console.error("Error fetching movies: ", error);
        this.setState({ loaded: true, error: true });
      });
  }

  componentWillUnmount() {
    if (!this.mobileQuery) return;
    if (this.mobileQuery.removeEventListener) {
      this.mobileQuery.removeEventListener("change", this.onMobileChange);
    } else if (this.mobileQuery.removeListener) {
      this.mobileQuery.removeListener(this.onMobileChange);
    }
  }

  componentDidUpdate(prevProps) {
    // 주소의 ?q= 값이 바뀌면(상세페이지에서 다시 넘어온 경우 등) 검색어를 맞춘다
    const prevSearch = prevProps.location ? prevProps.location.search : "";
    const search = this.props.location ? this.props.location.search : "";
    if (prevSearch !== search) {
      this.setState({
        searchQuery: new URLSearchParams(search).get("q") || "",
        page: 1,
        playingVideoId: null,
      });
    }
  }

  selectTab = (key) => {
    // 검색 중 흐려진 탭을 누르면 검색을 지우고 그 탭으로 이동한다
    if (!this.state.searchQuery.trim() && key === this.state.activeTab) return;
    this.setState({
      activeTab: key,
      searchQuery: "",
      page: 1,
      playingVideoId: null,
    });
  };

  onSearchChange = (event) => {
    this.setState({
      searchQuery: event.target.value,
      page: 1,
      playingVideoId: null,
    });
  };

  clearSearch = () => {
    this.setState({ searchQuery: "", page: 1, playingVideoId: null });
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
    const {
      movies,
      loaded,
      error,
      activeTab,
      searchQuery,
      page,
      playingVideoId,
    } = this.state;

    const isSearching = searchQuery.trim() !== "";
    const tabsDimmed = isSearching || this.state.searchFocused;

    // 검색 중이면 카테고리와 상관없이 전체 영상에서 찾고,
    // 아니면 선택한 탭(전체 탭은 모든 영상)의 영상만 보여준다.
    // 어느 경우든 최신순(new 값이 큰 순서)으로 정렬한다.
    const visibleMovies = movies
      .filter((movie) =>
        isSearching
          ? matchesSearch(movie, searchQuery)
          : activeTab === "all" || tabOf(movie) === activeTab,
      )
      .sort(
        (a, b) =>
          (parseInt(b.attributes.new, 10) || 0) -
          (parseInt(a.attributes.new, 10) || 0),
      );

    const totalPages = Math.max(1, Math.ceil(visibleMovies.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageMovies = visibleMovies.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE,
    );

    return (
      <div className="Movie">
        <div className="container">
          <div className="innerContainer1">
            <div className="category">
              <span>Home</span>
              <span>{">"}</span>
              <span>제품리뷰</span>
              <span>{">"}</span>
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
            <div className="movieSearch">
              <input
                type="search"
                className="movieSearchInput"
                placeholder={
                  this.state.isMobile
                    ? "모델명 또는 제품명으로 검색해보세요."
                    : "모델명 또는 제품명으로 검색해보세요. ex) TDM-MAX, 커플러 등"
                }
                value={searchQuery}
                onChange={this.onSearchChange}
                onFocus={() => this.setState({ searchFocused: true })}
                onBlur={() => this.setState({ searchFocused: false })}
                aria-label="동영상 검색"
              />
              {isSearching ? (
                <button
                  type="button"
                  className="movieSearchClear"
                  onClick={this.clearSearch}
                >
                  지우기
                </button>
              ) : null}
            </div>

            {isSearching && loaded && !error ? (
              <p className="movieSearchCount">
                검색 결과 {visibleMovies.length}개
              </p>
            ) : null}

            <div
              className={"movieTabs" + (tabsDimmed ? " searching" : "")}
              role="tablist"
              ref={this.tabsRef}
            >
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={!tabsDimmed && activeTab === tab.key}
                  className={
                    "movieTab" +
                    (tab.key === "all" ? " movieTabAll" : "") +
                    (!tabsDimmed && activeTab === tab.key ? " active" : "")
                  }
                  onClick={() => this.selectTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {error ? (
              <p className="movieEmpty">영상을 불러오지 못했습니다.</p>
            ) : loaded && visibleMovies.length === 0 ? (
              <p className="movieEmpty">
                {isSearching
                  ? "검색 결과가 없습니다."
                  : "등록된 영상이 없습니다."}
              </p>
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
                  ),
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

export default withRouter(Movie);
