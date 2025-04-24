import React, { Component } from "react";
import "../../../assets/search-emp/searchEmp.css";
import { createHashHistory } from 'history'
import axios from "axios";
export const history = createHashHistory()

export default class SearchSaleReport extends Component {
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
      name: "",
      from: "",
      to: "",
      dopCheck: false,
      type: this.props !== undefined && this.props.type ? this.props.type : "",
    };
  }

  componentDidMount = async () => {

    const branchList = await axios.get(process.env.REACT_APP_API_URL +"/api/admin/getBranchList");
    const updatedData = [...this.state.branchList, ...branchList.data];
    this.setState({
      branchList: updatedData,
    });
  };

  onBranchSelect = (branch) => this.setState({ branch });

  toggleDateRange = () => this.setState({ dopCheck: !this.state.dopCheck });

  onChange = (e) => this.setState({ [e.target.name]: e.target.value });


  onSubmit = async (e) => {
    e.preventDefault();

    let { from, to, branch } = this.state;
    const stock = ['wgst', 'wogst'];
    const params = new URLSearchParams();
    params.append('stock', stock.join(',')); // Convert array to comma-separated string
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    if (branch) params.append('branch', branch);

    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/admin/getSalesListReport?${params.toString()}`);
      this.props.onFilter(res.data);
      console.log(res.data);
    } catch (err) {
      console.log("Error: ", err.response.data);
    }
  };

  render() {
    return (
      <div className="container mt-3">
        <h3>Sale Report</h3>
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
              <label htmlFor="doj">From</label>
              <div className="form-group">
                <input
                  placeholder="Date"
                  name="from"
                  type="date"
                  id="from"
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
                  name="to"
                  type="date"
                  id="to"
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
              </div>
            </div>
          </div>
        </form>
      </div>
    );
  }
}