import React, { Component } from "react";
import "../../../assets/search-emp/searchEmp.css";
import { createHashHistory } from 'history'
import api from "../../../api";
import axios from "axios";
export const history = createHashHistory()

export default class SearchSale extends Component {
  constructor() {
    super();

    this.state = {
      smart_phones: ["All", "None"],
      feature_phones: ["All", "None"],
      accessories: ["All", "None"],
      smart_phone: 'All',
      feature_phone: 'All',
      accessory: 'All',
      branch: 'All',
      branchList: [],
      categoryList: [],
      name: "",
      from_dos: "",
      to_dos: "",
      dopCheck: false,
      type: this.props !== undefined && this.props.type ? this.props.type : "",
    };
  }

  componentDidMount = async () => {
    const branchList = await api.get(process.env.REACT_APP_API_URL +"/api/branch/getBranchList");
    const updatedData = [...this.state.branchList, ...branchList.data];

    const token = localStorage.getItem("auth-token");
    const adminRes = await axios.get(
      process.env.REACT_APP_API_URL + "/api/admin",
      {
        headers: { "x-auth-token": token },
      }
    );
    let salesList;
    if (adminRes.data.user && adminRes.data.user.role === "branch") {
      salesList = await api.get(process.env.REACT_APP_API_URL + "/api/sale/getSalesList?type="+ this.props.type +
        "&branch=" +
        adminRes.data.user.name
    );
    }else {
      salesList = await api.get(process.env.REACT_APP_API_URL +"/api/sale/getSalesList?type="+ this.props.type);
    }
    const categoryList = await api.get(process.env.REACT_APP_API_URL +"/api/category/getCategoryList");

    this.setState({
      branchList: updatedData,
      salesList: salesList.data,
      categoryList: categoryList.data
    });
  };

  onBranchSelect = (branch) => this.setState({ branch });

  onCategorySelect = (category) => {
    this.setState({ category });
  }

  toggleDateRange = () => this.setState({ dopCheck: !this.state.dopCheck });

  onChange = (e) => this.setState({ [e.target.name]: e.target.value });

  onClickAdd = (e) => {
    e.preventDefault();
    history.push('/addSales/' + this.props.type);
  }

  onClickAddProcut = (e) => {
    e.preventDefault();
    history.push('/addSaleProcut/' + this.props.type);
  }

  onSubmit = async (e) => {
    e.preventDefault();

    let { name, from_dos, to_dos, category, branch } = this.state;

    try {
      const res = await api.post(process.env.REACT_APP_API_URL +"/api/sale/searchSale", {
        name,
        from_dos,
        to_dos,
        branch, 
        category, 
        type: this.props.type
      });

      this.props.onFilter(res.data);
      console.log(res.data);
    } catch (err) {
      console.log("Error: ", err.response.data);
    }
  };

  render() {
    return (
      <div className="container mt-3">
        {
          this.props.type === 'wgst' && 
          <h3>Sales Bill With GST</h3>
        }
        {
          this.props.type === 'wogst' && 
          <h3>Sales Bill Wihout GST</h3>
        }
        {
          this.props.type === 'return' && 
          <h3>Sales Bill return</h3>
        }
        <form onSubmit={this.onSubmit}>
          <div className="row mt-3 px-3">
          <div className="col">
              <label htmlFor="team">Branch</label>
              <select className="form-control"
            value={this.state.branch}
            onChange={(e) =>
                      this.onBranchSelect(e.target.value)
                    }>
            <option value={"All"}>All</option>
            {this.state.branchList.map((data) => (
                <option value={data.name}>{data.name}</option>
            ))
            }
            <option value={"None"}>None</option>
            </select>
            </div>
            <div className="col">
            <label htmlFor="name">Category</label>
            <select className="form-control"
            value={this.state.category}
            onChange={(e) =>
                      this.onCategorySelect(e.target.value)
                    }>
            <option value={"All"}>All</option>
            {this.state.categoryList.map((data) => (
                <option value={data.name}>{data.name}</option>
            ))
            }
            <option value={"None"}>None</option>
            </select>
            </div>
            <div className="col">
              <label htmlFor="doj">Search</label>
              <div className="form-group">
                <input
                  placeholder="Enter text"
                  name="name"
                  type="text"
                  id="name"
                  className="form-control"
                  onChange={this.onChange}
                />
              </div>
            </div>
            <div className="col">
              <label htmlFor="doj">From</label>
              <div className="form-group">
                <input
                  placeholder="Date"
                  name="from_dos"
                  type="date"
                  id="from_dos"
                  className="form-control"
                  onChange={this.onChange}
                />
              </div>
            </div>
            <div className="col">
              <label htmlFor="doj">To</label>
              <div className="form-group">
                <input
                  placeholder="Date"
                  name="to_dos"
                  type="date"
                  id="to_dos"
                  className="form-control"
                  onChange={this.onChange}
                />
              </div>
            </div>
            <div
              className="col"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
<div className="form-group row">
  <button className="btn btn-danger" style={{ marginTop: '12px' }}>
    <i
      className="fas fa-search"
      style={{ cursor: "pointer", fontSize: "20px" }}
    ></i>
  </button>
  <button
    className="btn btn-primary"
    onClick={this.onClickAdd}
    style={{ marginTop: '12px', marginLeft: '10px' }} // 👈 consistent spacing
  >
    <i
      className="fas fa-user-plus"
      style={{ cursor: "pointer", fontSize: "20px" }}
    ></i>
  </button>
</div>

            </div>
          </div>
        </form>
      </div>
    );
  }
}
