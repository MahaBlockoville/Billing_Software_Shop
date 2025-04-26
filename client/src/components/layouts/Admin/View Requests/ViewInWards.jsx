import axios from "axios";
import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../../context";
import AdminSidePanel from "../AdminSidePanel";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../../assets/images/noEmp.png";
import SearchInWard from "../SearchInWard";
import InWardCard from "../InWardCard";
let count = 0;

export default class ViewInWards extends Component {
  constructor() {
    super();

    this.state = {
      allInwardList: [],
      inwardList: [],
      type: '',
      loading: true,
      page: 1,
      limit: 15,
      totalPages: 0,
      totalItems: 0,
      countData: [],
    };
  }

  fetchInWardList = async () => {
    const type = this.props.match.params.type;
    const { page, limit } = this.state;
    const response = await axios.get(process.env.REACT_APP_API_URL + `/api/admin/getInWardListWithPagination`, {
      params: { page, limit, type }
    });
    this.setState({
      loading: false,
      inwardList: response.data.data,
      totalItems: response.data.totalItems,
      totalPages: response.data.totalPages,
    });
  }

  handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= this.state.totalPages) {
      this.setState({ page: newPage }, () => {
        this.props.history.push(`?page=${newPage}`);
        this.fetchInWardList();
      });
    }
  };
  
  
  renderPagination() {
    const { page, totalPages } = this.state;
    return (
      <div>
        <button
        className="btn btn-primary"
          onClick={() => this.handlePageChange(page - 1)}
          disabled={page === 1}
        >
          Prev
        </button>
        <span> Page {page} of {totalPages} </span>
        <button
                className="btn btn-primary"
          onClick={() => this.handlePageChange(page + 1)}
          disabled={page === totalPages}
        >
          Next
        </button>
      </div>
    );
  }


  componentDidMount = async () => {
    const type = this.props.match.params.type;
    this.setState({type: type});
    this.fetchInWardList();
    const inwardCount = await axios.get(process.env.REACT_APP_API_URL + "/api/admin/inwardCount?type=" + this.props.match.params.type);
    console.log(inwardCount.data, 'inwardCount');
    this.setState({
      countData: inwardCount.data
    })
  };

  componentDidUpdate = async (prevProps, prevState) => {
    console.log(prevProps.match,  this.props.match, 'componentDidUpdate',
    prevState.type, this.state.type);
    if(prevProps.match.params !== undefined && 
      this.props.match.params !== undefined &&
      prevProps.match.params.type !==  this.props.match.params.type) {
      console.log('componentDidUpdate within')
      const type = this.props.match.params.type;
      this.setState({type: type});
      count = count + 1;
      this.fetchInWardList();
    }
  }
  // to filter data according to search criteria
  onFilter = async (inwardList, branch, category) => {
    if(branch && branch !== 'All' && branch !== 'Select' && category && category !== 'All' && category !== 'Select') {
      const inwardCount = await axios.get(process.env.REACT_APP_API_URL + "/api/admin/inwardCount?type=" + this.props.match.params.type
        + '&category=' + category + '&branch=' + branch
      );
      console.log(inwardCount.data, 'inwardCount');
      this.setState({
        countData: inwardCount.data
      })
    }
    if(branch && branch !== 'All' && branch !== 'Select' && !category) {
      const inwardCount = await axios.get(process.env.REACT_APP_API_URL + "/api/admin/inwardCount?type=" + this.props.match.params.type
        + '&branch=' + branch
      );
      console.log(inwardCount.data, 'inwardCount');
      this.setState({
        countData: inwardCount.data
      })
    }
    if(category && category !== 'All' && category !== 'Select' && !branch) {
      const inwardCount = await axios.get(process.env.REACT_APP_API_URL + "/api/admin/inwardCount?type=" + this.props.match.params.type
        + '&category=' + category
      );
      console.log(inwardCount.data, 'inwardCount');
      this.setState({
        countData: inwardCount.data
      })
    }
    this.setState({ inwardList });
  };

  handleCallback = async (callback) => {
    if(callback.status === "deleted") {
      const type = this.props.match.params.type;
      this.setState({type: type});
      this.fetchInWardList();
    }
  };

  render() {
    return (
      <Consumer>
        {(value) => {
          let { user } = value;

          const token = localStorage.getItem("auth-token");

          if (!token) return <Redirect to="/login" />;
          if (user && (user.role !== "admin"  && user.role !== 'branch'))
            return <Redirect to="/empDashBoard" />;

          return (
            <Spring
              from={{ opacity: 0 }}
              to={{ opacity: 1 }}
              config={{ duration: 300 }}
            >
              {(props) => (
                <>
                  <div className="row m-0">
                    {/* left part */}
                    <div className="col-2 p-0 leftPart">
                      <AdminSidePanel />
                    </div>

                    {/* right part */}
                    <div className="col " style={props}>
                      <div className="row">
                        <SearchInWard onFilter={this.onFilter} type={this.state.type} />
                      </div>

                      {/* branch list */}
                      {this.state.loading ? (
                        <h1 className="text-center">Loading...</h1>
                      ) : this.state.inwardList.length ? (
                        <div className="container">
                          <div
                            className="row"
                            style={{
                              display: "flex",
                            }}
                          >
                            <InWardCard 
                            countData={this.state.countData}
                            inwardList={this.state.inwardList} 
                            allInwardList={this.state.allInwardList} 
                            type={this.state.type} 
                            parentCallback={this.handleCallback} />
                            <div className="right">
                          {this.renderPagination()}
                          </div>
                          </div>
                        </div>
                      ) : (
                        <div className="container  text-secondary text-center mt-2">
                          <img
                            src={noEmp}
                            alt=""
                            height="200px"
                            className="mt-5"
                          />
                          <h1 className="mt-4">Not found...</h1>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </Spring>
          );
        }}
      </Consumer>
    );
  }
}
