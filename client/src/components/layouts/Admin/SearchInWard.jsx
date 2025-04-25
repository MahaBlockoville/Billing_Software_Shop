import React, { Component } from "react";
import "../../../assets/search-emp/searchEmp.css";
import { createHashHistory } from 'history'
import api from "../../../api";
import axios from "axios";
export const history = createHashHistory()

export default class SearchInWard extends Component {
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
      from_date: "",
      to_date: "",
      doi: "",
      category: "",
      dopCheck: false,
      type: this.props !== undefined && this.props.type ? this.props.type : "",
      admin: undefined,
    };
  }

  componentDidMount = async () => {     
    const branchList = await api.get(process.env.REACT_APP_API_URL +"/api/branch/getBranchList");
    const updatedData = [...this.state.branchList, ...branchList.data];
    const categoryList = await api.get(process.env.REACT_APP_API_URL +"/api/category/getCategoryList");
    this.setState({
      branchList: updatedData,
      categoryList: [...categoryList.data, ...this.state.categoryList]
    });
    const token = localStorage.getItem("auth-token");
    const adminRes = await axios.get(process.env.REACT_APP_API_URL +"/api/admin", {
      headers: { "x-auth-token": token },
    });
    console.log("admin profile: ", adminRes.data.user);
    this.setState({
      admin: adminRes.data.user,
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
    history.push('/addInWard/' + this.props.type);
  }


  onSubmit = async (e) => {
    e.preventDefault();

    let { name, doi, category, branch, from_date, to_date } = this.state;

    try {
      const res = await api.post(process.env.REACT_APP_API_URL +"/api/inward/searchInward", {
        name,
        doi,
        from_date,
        to_date,
        category, 
        branch, 
        type: this.props.type
      });

      this.props.onFilter(res.data, branch);
      console.log(res.data);
    } catch (err) {
      console.log("Error: ", err.response.data);
    }
  };

  render() {
    return (
      <div className="container mt-3">
        {
          this.props.type === 'firstPurchase' && 
          <h3>Purchase List</h3>
        }
        {
          this.props.type === 'secondPurchase' && 
          <h3>Second Purchase List</h3>
        }
        {
          this.props.type === 'purchaseReturn' && 
          <h3>Purchase Return List</h3>
        }
        {
          this.props.type === 'secondReturn' && 
          <h3>Second Return List</h3>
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
              <label htmlFor="from_date">From</label>
              <div className="form-group">
                <input
                  placeholder="Date"
                  name="from_date"
                  type="date"
                  id="from_date"
                  className="form-control"
                  onChange={this.onChange}
                />
              </div>
            </div>
            <div className="col">
              <label htmlFor="to_date">To</label>
              <div className="form-group">
                <input
                  placeholder="Date"
                  name="to_date"
                  type="date"
                  id="to_date"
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
              <div className="form-group m-0 p-0">
                <button className="btn btn-primary">
                  <i
                    className="fas fa-search p-2"
                    style={{ cursor: "pointer", fontSize: "20px" }}
                  ></i>
                </button>
                <br/>
                {
                  this.state.admin && (this.state.admin.role === "admin") && 
                  (this.props.type === 'firstPurchase' || 
                  this.props.type === 'secondPurchase') &&
                <button className="btn btn-primary" onClick={this.onClickAdd} style={{marginTop: '12px'}}>
                  <i
                    className="fas fa-user-plus p-2"
                    style={{ cursor: "pointer", fontSize: "20px" }}
                  ></i>
                </button>
                }
              </div>
            </div>
          </div>
        </form>
      </div>
    );
  }
}
