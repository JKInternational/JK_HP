import React from "react";
import axios from "axios";
import ProductCard from "./ProductCard";
import withRouter from "./util.js";
import QueryString from "qs";
import "./Brand.css";

class SearchPage extends React.Component {
  constructor(props) {
    super(props);
  }

  state = {
    searchFunction: {},
    searchquery: "",
  };

  componentDidMount = async () => {
    var iserror = false;

    var query = QueryString.parse(this.props.location.search, {
      ignoreQueryPrefix: true,
    });

    var bbb = query["searchword"] ? query["searchword"] : "";

    if (bbb == "") {
      this.setState({
        searchFunction: { data: { data: [] } },
      });
      return;
    }

    this.setState({ searchquery: bbb });

    try {
      // console.log(this.props.params.query);
      const response = await axios.get(
        "https://api.jkintl.co.kr/api/items/?populate=*&_limit=-1&pagination[pageSize]=200&filters[$or][0][description][$containsi]=" +
          bbb +
          "&filters[$or][1][name][$containsi]=" +
          bbb +
          "&filters[$or][2][mainDescription][$containsi]=" +
          bbb
      );

      if (
        response &&
        response.data &&
        response.data.data &&
        response.data.data.map
      ) {
        var grouped = [];
        var each = [];
        for (var i = 0; i < response.data.data.length; ++i) {
          if (i % 2 == 0) {
            each = [response.data.data[i]];
          } else {
            each.push(response.data.data[i]);
            grouped.push(each);
            each = [];
          }
        }
        if (each.length > 0) {
          grouped.push(each);
        }
        response.data.data = grouped;
      }
      this.setState({ searchFunction: response });
    } catch (error) {
      iserror = true;
    }
    if (iserror) {
      this.setState({
        searchFunction: { data: { data: [] } },
      });
    }
  };

  render() {
    // 검색 결과 개수 (결과는 두 개씩 묶여 있으므로 묶음 안의 제품 수를 모두 더한다)
    const resultGroups =
      this.state.searchFunction.data && this.state.searchFunction.data.data;
    const isLoaded = Array.isArray(resultGroups);
    const resultCount = isLoaded
      ? resultGroups.reduce((sum, group) => sum + group.length, 0)
      : 0;
    const showResultHeader = isLoaded && this.state.searchquery !== "";

    // if (this.state.searchFunction) {
    //   console.log("kim");
    //   console.log(this.state.searchFunction);
    //   console.log("YO");
    // }

    return (
      <>
        <div className="SearchPage">
          <div className="container">
            <div className="innerContainer1">
              <div className="category">
                <span>Home</span>
                <span>></span>
                <span>상품검색</span>
              </div>
              <p>
                <h1>
                  {this.state.searchquery != ""
                    ? '"' +
                      this.state.searchquery +
                      '"' +
                      "에 대한 검색 결과입니다."
                    : "검색어를 입력해주세요."}
                </h1>
              </p>
              <div id="line" />
            </div>
          </div>

          <div className="navbar_search1">
            <form action="searchpage">
              <input type="text" name="searchword" placeholder="상품 검색" />
              {/* <Link to="searchpage"> */}
              <input type="submit" value="" id="searchBtn" />
              {/* <img src={searchBtn} /> */}
              {/* </Link> */}
            </form>
          </div>

          <div className="fix_width">
            {showResultHeader ? (
              <div className="section">
                {resultCount > 0
                  ? "총 " + resultCount + "개의 제품"
                  : "검색하신 상품이 없습니다."}
              </div>
            ) : (
              ""
            )}

            <div className="stuffgroup">
              {resultCount > 0
                ? resultGroups.map((pairItem, index) => (
                    <div className="stuffPairGroup" key={index}>
                      {pairItem.map((item) => (
                        <ProductCard key={item.id} item={item} />
                      ))}
                    </div>
                  ))
                : ""}
            </div>
            <div id="blank" />
          </div>
        </div>
      </>
    );
  }
}

export default withRouter(SearchPage);
