import { ReactComponent as Arrow } from "./imgs/arrow.svg";
import gear1 from "./imgs/gear1.svg";
import gear2 from "./imgs/gear2.svg";
import youtube_logo from "./imgs/youtube_logo.png";
import jk_logo from "./imgs/jk_logo.svg";

import Modal from "./Modal";

import React from "react";
import "./Main.css";
import { Link } from "react-router-dom";
import Carousel, { CarouselItem } from "./Carousel";
import { ScrollMenu } from "react-horizontal-scrolling-menu";
import "./hideScrollbar.css";
import axios from "axios";
import formatTags from "./formatTags";
import VideoThumb from "./VideoThumb";

// 메인에서 NEW ARRIVAL / BEST ITEM 에 보여줄 최대 제품 수
const MAIN_ITEM_LIMIT = 8;

class Main extends React.Component {
  state = {
    carousels: [],
    newArrival: {},
    bestItem: {},
    error: null,
    firstMovie: null,
    secondMovie: null,
    thirdMovie: null,
    playingVideoId: null, // 지금 재생 중인 HOT VIDEO 의 video_id (한 번에 1개만 재생)
    day: null,
    week: null,
    month: null,
    year: null,
    total: null,
    previousDay: null,
    previousWeek: null,
    previousMonth: null,
    previousYear: null,
    previousTotal: null, // previousValue를 초기화하지 않음
  };

  componentDidMount = async () => {
    // 방문자 수 처리는 화면 표시와 별개이므로 기다리지 않고 따로 진행한다.
    this.startVisitorTracking();

    // 화면에 필요한 데이터는 서로 기다릴 이유가 없으므로 동시에 요청한다.
    await Promise.all([
      this.loadCarousels(),
      this.loadNewArrival(),
      this.loadBestItem(),
      this.loadMovies(),
    ]);
  };

  startVisitorTracking = async () => {
    // 이전 값으로 데이터 업데이트
    await this.fetchPreviousValue();
    this.updateVisitorCounts();
    // 1분마다 시간을 확인하여 리셋
    this.interval = setInterval(this.checkTimeAndResetCounts, 60000); // 1분마다 확인
  };

  loadCarousels = async () => {
    try {
      const response = await axios.get(
        "https://api.jkintl.co.kr/api/carousels?populate=*&sort=priority:desc&filters[post]=on",
      );
      const carousels = response.data.data; // response.data.data로 수정

      // Strapi로부터 가져온 carousel 데이터를 사용하여 state 업데이트
      this.setState({ carousels });
      this.preloadBanners(carousels);
    } catch (error) {
      console.error("Error fetching carousels: ", error);
      this.setState({ error });
    }
  };

  loadNewArrival = async () => {
    try {
      const response = await axios.get(
        "https://api.jkintl.co.kr/api/items/?_limit=-1&populate=*&filters[newArrival]=1&sort[0]=newArrivalOrder:desc",
      );
      /* 통신이 잘 됐고, 그 결과가 있고, 그 결과에 strapi 에서 주는 data 가 있고, 그 data가 array인경우 (array는 map이라는 함수가 있음) */
      if (
        response &&
        response.data &&
        response.data.data &&
        response.data.data.map
      ) {
        var limited = response.data.data.slice(0, MAIN_ITEM_LIMIT);
        var grouped = []; //2개씩 묶은것을 넣을 array
        var each = []; //2개씩 묶을 array
        // response.data.data = [item, item, item, item]
        for (var i = 0; i < limited.length; ++i) {
          //현재 index를 2로 나누어 나머지가 0인경우
          //즉 0, 2, 4, 6, ...짝수.
          if (i % 2 == 0) {
            //each라는 array = [ 현재 index의 item ]
            //즉, 현재의 item 1개만 담긴 새로운 array를 만든다.
            each = [limited[i]];
            //홀수번재 차례
          } else {
            // 홀수번 차례가 되면 each라는 array에 현재 index의 item 을 넣는다.
            // 그러면 당연히 [ 짝수번째, 홀수번째 ] 이렇게 될거고
            each.push(limited[i]);
            // [ 작수번쨰, 홀수번째 ] 이 array를 grouped라는 array에 넣는다.
            grouped.push(each);
            // 2개씩 나누어 담을 array 초기화.
            each = [];
          }
        }
        // 만약 new arraival 이 짝수개가 아니고 홀수개인경우,
        // 마지막것은 grouped에 들어가지 못했다. 따라서 each array가 초기화되지 않은 상태로 끝났다면 (즉, 1개만 있는 상태로 끝났다면)
        // grouped에 넣는다.
        if (each.length > 0) {
          grouped.push(each);
        }
        // response.data.data을 과거 [item, item, item, item]가 아닌
        // [[item, item], [item,item]] array로 바꾸어준다.
        response.data.data = grouped;
        // 사실 여기서 newArraival 에 그냥 넣어도 되지만 데이터의 원본 형태를 지키기 위해서 response.data.data에 grouped를 넣었음.
      }
      this.setState({ newArrival: response });
    } catch (error) {
      this.setState({ error });
    }
  };

  loadBestItem = async () => {
    try {
      const response = await axios.get(
        "https://api.jkintl.co.kr/api/items/?_limit=-1&populate=*&filters[bestItem]=1&sort[0]=bestItemOrder:desc",
      );

      if (
        response &&
        response.data &&
        response.data.data &&
        response.data.data.map
      ) {
        var limited = response.data.data.slice(0, MAIN_ITEM_LIMIT);
        var grouped = [];
        var each = [];
        for (var i = 0; i < limited.length; ++i) {
          if (i % 2 == 0) {
            each = [limited[i]];
          } else {
            each.push(limited[i]);
            grouped.push(each);
            each = [];
          }
        }
        if (each.length > 0) {
          grouped.push(each);
        }
        response.data.data = grouped;
      }
      this.setState({ bestItem: response });
    } catch (error) {
      this.setState({ error });
    }
  };

  loadMovies = async () => {
    try {
      const response = await axios.get(
        "https://api.jkintl.co.kr/api/movies?populate=*&pagination[limit]=-1",
      );
      const movies = response.data.data;

      // "first", "second", "third" 항목을 가진 영화를 찾습니다.
      const firstMovie =
        movies.find((movie) => movie.attributes.main_section === "first") ||
        null;
      const secondMovie =
        movies.find((movie) => movie.attributes.main_section === "second") ||
        null;
      const thirdMovie =
        movies.find((movie) => movie.attributes.main_section === "third") ||
        null;

      // "first", "second", "third" 항목을 가진 영화가 없을 경우 오류 처리
      // if (!firstMovie || !secondMovie || !thirdMovie) {
      //   throw new Error("Some movies not found");
      // }

      // 모든 항목이 존재할 경우 state에 저장
      this.setState({
        firstMovie,
        secondMovie,
        thirdMovie,
        error: null, // 오류가 없으므로 error 상태를 null로 설정
      });
    } catch (error) {
      console.error("Error fetching movies: ", error);
      this.setState({ error });
    }
  };

  // 지금 화면이 모바일 배너를 쓰는 폭인지 (CSS 의 max-width: 600px 와 같은 기준)
  isMobileView = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 600px)").matches;

  // 첫 번째 배너 이후의 배너는 첫 화면이 그려진 뒤에 미리 받아 둔다.
  // (지금 화면에서 쓰지 않는 PC용/모바일용 배너는 받지 않는다.)
  preloadBanners = (carousels) => {
    const run = () => {
      const mobile = this.isMobileView();
      carousels.slice(1).forEach((carousel) => {
        const field = mobile
          ? carousel.attributes.image_Mobile
          : carousel.attributes.image_deskTop;
        const url =
          field && field.data && field.data[0] && field.data[0].attributes.url;
        if (url) {
          const img = new Image();
          img.src = "https://api.jkintl.co.kr" + url;
        }
      });
    };
    if (document.readyState === "complete") {
      setTimeout(run, 1500);
    } else {
      window.addEventListener("load", () => setTimeout(run, 1500), {
        once: true,
      });
    }
  };

  fetchPreviousValue = async () => {
    try {
      const response = await axios.get("https://api.jkintl.co.kr/api/admins");
      const data = response.data.data[0].attributes;

      this.setState({
        day: Number(data.day),
        week: Number(data.week),
        month: Number(data.month),
        year: Number(data.year),
        total: Number(data.total),
        previousDay: Number(data.day),
        previousWeek: Number(data.week),
        previousMonth: Number(data.month),
        previousYear: Number(data.year),
        previousTotal: Number(data.total),
      });
    } catch (error) {
      console.error("이전 값 가져오기 에러:", error);
    }
  };

  componentWillUnmount() {
    clearInterval(this.interval); // 컴포넌트가 언마운트될 때 interval 정리
  }

  fetchPreviousValue = async () => {
    try {
      const response = await axios.get("https://api.jkintl.co.kr/api/admins");
      const data = response.data.data[0].attributes;

      this.setState({
        day: Number(data.day),
        week: Number(data.week),
        month: Number(data.month),
        year: Number(data.year),
        total: Number(data.total),
        previousDay: Number(data.day),
        previousWeek: Number(data.week),
        previousMonth: Number(data.month),
        previousYear: Number(data.year),
        previousTotal: Number(data.total),
      });
    } catch (error) {
      console.error("이전 값 가져오기 에러:", error);
    }
  };

  updateVisitorCounts = async () => {
    const {
      previousDay,
      previousWeek,
      previousMonth,
      previousYear,
      previousTotal,
    } = this.state;
    const updatedValues = {
      day: previousDay + 1,
      week: previousWeek + 1,
      month: previousMonth + 1,
      year: previousYear + 1,
      total: previousTotal + 1,
    };

    const requestData = {
      data: updatedValues,
    };

    try {
      await axios.put("https://api.jkintl.co.kr/api/admins/1", requestData);
      console.log("데이터 전송 성공");
      this.setState(updatedValues);
    } catch (error) {
      console.error("데이터 전송 에러:", error);
    }
  };

  checkTimeAndResetCounts = () => {
    const now = new Date();
    const currentDay = now.getDay(); // 일요일 체크
    const currentDate = now.getDate(); // 월 첫날 체크
    const currentMonth = now.getMonth(); // 연 첫날 체크

    // 만약 현재 시간이 자정이고, 분도 0분이면 방문자 수를 리셋합니다.
    if (now.getHours() === 0 && now.getMinutes() === 0) {
      // 서버에 방문자 수를 리셋하는 요청을 보냅니다.
      this.resetVisitorCounts();
    } else {
      // 시간이 변경된 경우에만 리셋
      this.setState((prevState) => ({
        day: currentDay === 0 ? 0 : prevState.day, // 다음주가 시작되면 리셋
        week: currentDay === 0 ? 0 : prevState.week, // 다음주가 시작되면 리셋
        month: currentDate === 1 ? 0 : prevState.month, // 다음달이 시작되면 리셋
        year: currentMonth === 0 && currentDate === 1 ? 0 : prevState.year, // 다음해가 시작되면 리셋
      }));
    }
  };

  resetVisitorCounts = async () => {
    try {
      // 서버에 방문자 수를 리셋하는 POST 요청을 보냅니다.
      await axios.post("https://api.jkintl.co.kr/api/reset-visitors");
      console.log("방문자 수 초기화 요청 성공");
      // 필요한 경우 초기화 성공 메시지를 사용자에게 표시할 수 있습니다.
    } catch (error) {
      console.error("방문자 수 초기화 요청 에러:", error);
      // 초기화 요청 실패 시 에러 메시지를 처리할 수 있습니다.
    }
  };

  resetCounts = () => {
    const now = new Date();
    const currentDay = now.getDay(); // 일요일 체크
    const currentDate = now.getDate(); // 월 첫날 체크
    const currentMonth = now.getMonth(); // 연 첫날 체크

    this.setState((prevState) => ({
      day: 0, // 매일 자정에 리셋
      week: currentDay === 0 ? 0 : prevState.week, // 일요일에 리셋
      month: currentDate === 1 ? 0 : prevState.month, // 월 첫날에 리셋
      year: currentMonth === 0 && currentDate === 1 ? 0 : prevState.year, // 연 첫날에 리셋
    }));
  };

  playVideo = (videoId) => {
    this.setState({ playingVideoId: videoId });
  };

  render() {
    const { carousels, firstMovie, secondMovie, thirdMovie, error } =
      this.state;
    const isMobile = this.isMobileView();

    if (error) {
      return <div>Error: {error.message}</div>;
    }

    if (!carousels.length || !firstMovie || !secondMovie || !thirdMovie) {
      return (
        <div className="Logos">
          <img className="LogosImg" src={jk_logo} />
        </div>
      );
    }

    return (
      <>
        <div className="Main">
          <Modal />
          <div className="carouselContainer">
            <Carousel>
              {carousels.map((carousel, index) => (
                <Link to={carousel.attributes.address} key={carousel.id}>
                  <CarouselItem key={carousel.id}>
                    {/* 이미지 호출 주소 생성 */}
                    <img
                      className="bannerImg"
                      loading={isMobile || index > 0 ? "lazy" : undefined}
                      src={
                        "https://api.jkintl.co.kr" +
                        carousel.attributes.image_deskTop.data[0].attributes.url
                      }
                      alt={
                        carousel.attributes.image_deskTop.data[0].attributes
                          .caption
                      }
                    />
                  </CarouselItem>
                </Link>
              ))}
            </Carousel>
          </div>

          <div className="carouselContainerMobile">
            <Carousel>
              {carousels.map((carousel, index) => (
                <Link to={carousel.attributes.address} key={carousel.id}>
                  <CarouselItem key={carousel.id}>
                    <img
                      className="bannerImg"
                      loading={!isMobile || index > 0 ? "lazy" : undefined}
                      src={
                        "https://api.jkintl.co.kr" +
                        carousel.attributes.image_Mobile.data[0].attributes.url
                      }
                      alt={
                        carousel.attributes.image_Mobile.data[0].attributes
                          .caption
                      }
                    />
                  </CarouselItem>
                </Link>
              ))}
            </Carousel>
          </div>

          <div className="fix_width">
            <div className="deskTop">
              <div className="section1 sectionHead sectionHeadNew">
                <span className="sectionTitle">NEW ARRIVAL</span>
                <span className="sectionDesc">새로 출시된 제품</span>
              </div>
              <div className="scrollArrow">
                <div id="arrow">
                  <Arrow width="40" height="40" />
                </div>
                <ScrollMenu>
                  <div className="mainStuffgroup" id="stuffGroupMobile">
                    {/*
                예전에 데이터가 담긴 array : [item0, item1, item2, item3]
                예전 map함수는 각각을 <ul class=container0></ul>로 만들어 총 4개의 <ul></ul>을 만든다.
                하지만 이제 우리의 array는 이렇게 생겼다.
                [[item0, item1], [item2, item3]]
                이제 가장 밖의 [] 기준으로 map을 돌게되면, 첫번째에서는 [item0, item1]이 나오고,
                그 다음번에서는 [item2, item3]이 나온다.
                
                그러면 가장 밖의 []기준에서 map을 돌고, 그 안에서 2개씩 담긴 array기준으로 map을 돌면서 item0, item1 혹은 item2, item3을 <ul></ul>로 출력할 수 있게 된다.
                따라서 가장 밖의 []에서는 2개의 <ul></ul>을 담기 위한 div를 하나 만들고 (<div class="stuffPairGroup"></div>) 저렇게 만든 <div> 안에 2개의 <ul></ul>을 출력해서
                <ul></ul> 을 짝지어서 1개의 <div>로 묶을 수 있게 된다.
                stuffPairGrup은 css에서 확인해보면 warp이 걸려있어서 스크롤이 줄어들면 stuffPairGroup이 일단 덩어리로 밑으로 내려가고
                더 줄어들면 <ul></ul> 이 쪼개져서 밑으로 내려간다.
                굳. b
            
              */}
                    {this.state.newArrival.data &&
                    this.state.newArrival.data.data.map
                      ? this.state.newArrival.data.data.map((pairItem) => {
                          return (
                            <div
                              class="stuffPairGroup"
                              id="stuffPairGroupMobile"
                            >
                              {pairItem.map((singleItem) => {
                                return (
                                  <ul className="mainCardWrap" key={singleItem.id}>
                                    <Link
                                      to={"/detail/" + singleItem.id}
                                      className="mainCardLink"
                                    >
                                      <li className="mainCard">
                                        <div className="mainCardImgBox">
                                          <img
                                            className="mainCardImg"
                                            src={
                                              "https://api.jkintl.co.kr" +
                                              (singleItem.attributes.indexImage.data.attributes.formats
                                                ?.medium?.url ||
                                                singleItem.attributes.indexImage.data.attributes.url)
                                            }
                                            loading="lazy"
                                            decoding="async"
                                            alt={singleItem.attributes.name}
                                          />
                                        </div>
                                        <p className="mainCardTag">
                                          {formatTags(singleItem.attributes.mainDescription)}
                                        </p>
                                        <p className="mainCardName">{singleItem.attributes.name}</p>
                                      </li>
                                    </Link>
                                  </ul>
                                );
                              })}
                            </div>
                          );
                        })
                      : ""}
                  </div>
                </ScrollMenu>
              </div>

              <div className="section1 sectionHead sectionHeadBest">
                <span className="sectionTitle">BEST ITEM</span>
                <span className="sectionDesc">가장 많이 찾는 제품</span>
              </div>
              <div className="scrollArrow">
                <div id="arrow">
                  <Arrow width="40" height="40" />
                </div>
                <ScrollMenu>
                  <div className="mainStuffgroup" id="stuffGroupMobile">
                    {this.state.bestItem.data &&
                    this.state.bestItem.data.data.map
                      ? this.state.bestItem.data.data.map((pariItem) => {
                          return (
                            <div
                              class="stuffPairGroup"
                              id="stuffPairGroupMobile"
                            >
                              {pariItem.map((singleItem) => {
                                return (
                                  <ul className="mainCardWrap" key={singleItem.id}>
                                    <Link
                                      to={"/detail/" + singleItem.id}
                                      className="mainCardLink"
                                    >
                                      <li className="mainCard">
                                        <div className="mainCardImgBox">
                                          <img
                                            className="mainCardImg"
                                            src={
                                              "https://api.jkintl.co.kr" +
                                              (singleItem.attributes.indexImage.data.attributes.formats
                                                ?.medium?.url ||
                                                singleItem.attributes.indexImage.data.attributes.url)
                                            }
                                            loading="lazy"
                                            decoding="async"
                                            alt={singleItem.attributes.name}
                                          />
                                        </div>
                                        <p className="mainCardTag">
                                          {formatTags(singleItem.attributes.mainDescription)}
                                        </p>
                                        <p className="mainCardName">{singleItem.attributes.name}</p>
                                      </li>
                                    </Link>
                                  </ul>
                                );
                              })}
                            </div>
                          );
                        })
                      : ""}
                  </div>
                </ScrollMenu>
              </div>

              <div className="section1 sectionHead sectionHeadVideo">
                <span className="sectionTitle">HOT VIDEO</span>
                <span className="sectionDesc">제품 리뷰 영상</span>
              </div>
              <div className="container3" id="mainContainer3">
                <ul className="link1">
                  <li>
                    <VideoThumb
                      size="large"
                      videoId={firstMovie.attributes.video_id}
                      title={firstMovie.attributes.title}
                      playing={this.state.playingVideoId === firstMovie.attributes.video_id}
                      onPlay={this.playVideo}
                    />
                  </li>
                  <li>
                    <ul className="link1_title">
                      <li>
                        <img src={youtube_logo} width="50" height="auto" />
                      </li>
                      <li>
                        <h4 id="hv_title1">{firstMovie.attributes.title}</h4>
                      </li>
                    </ul>
                  </li>
                </ul>
                <ul className="link2_3">
                  <li>
                    <ul className="link2">
                      <li>
                        <VideoThumb
                          size="small"
                          videoId={secondMovie.attributes.video_id}
                          title={secondMovie.attributes.title}
                          playing={this.state.playingVideoId === secondMovie.attributes.video_id}
                          onPlay={this.playVideo}
                        />
                      </li>
                      <li>
                        <ul className="link2_title">
                          <li>
                            <img
                              id="yt_logo"
                              src={youtube_logo}
                              width="40"
                              height="auto"
                            />
                          </li>
                          <li>
                            <h6 className="mainMovieTitle">
                              {secondMovie.attributes.title}
                            </h6>
                          </li>
                        </ul>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <ul className="link3">
                      <li>
                        <VideoThumb
                          size="small"
                          videoId={thirdMovie.attributes.video_id}
                          title={thirdMovie.attributes.title}
                          playing={this.state.playingVideoId === thirdMovie.attributes.video_id}
                          onPlay={this.playVideo}
                        />
                      </li>
                      <li>
                        <ul className="link2_title">
                          <li>
                            <img
                              id="yt_logo"
                              src={youtube_logo}
                              width="40"
                              height="auto"
                            />
                          </li>
                          <li>
                            <h6 className="mainMovieTitle">
                              {thirdMovie.attributes.title}
                            </h6>
                          </li>
                        </ul>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <h5 id="more">
                      <Link to="movie">+ 더보기</Link>
                    </h5>
                  </li>
                </ul>
              </div>
            </div>
            <Link to="/as">
              <div className="asInfo">
                <div className="gearText">
                  <div id="gearIcons">
                    <img
                      className="gearIcon1"
                      src={gear1}
                      width="37"
                      height="37"
                    />
                    <img
                      className="gearIcon2"
                      src={gear2}
                      width="20.6"
                      height="auto"
                    />
                  </div>
                  <h1 className="asInfoText">A/S 안내</h1>
                </div>
                <h4 className="consultation">
                  상담시간: 평일 오전 10시 ~ 오후 5시
                  <br />
                  점심시간: 평일 오후 12시 ~ 오후 1시
                </h4>
              </div>
            </Link>
          </div>
        </div>
      </>
    );
  }
}

export default Main;
