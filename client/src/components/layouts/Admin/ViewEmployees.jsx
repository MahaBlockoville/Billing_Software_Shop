import axios from "axios";
import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../context";
import EmpCard from "./EmpCard";
import SearchEmp from "./SearchEmp";
import AdminSidePanel from "./AdminSidePanel";
import noEmp from "../../../assets/images/noEmp.png";
import { Spring } from "react-spring/renderprops";
import { createHashHistory } from 'history'
import api from "../../../api";
export const history = createHashHistory()

export default class ViewEmployees extends Component {
  constructor() {
    super();

    this.state = {
      empList: [],
      loading: true,
    };
  }

  componentDidMount = async () => {
    const empList = await api.get(process.env.REACT_APP_API_URL +"/api/employee/getEmpList");
    console.log("List: ", empList.data);
    this.setState({
      empList: empList.data,
      loading: false,
    });
  };

  // to filter data according to search criteria
  onFilter = (empList) => {
    this.setState({ empList });
  };

  onClickAdd = (e) => {
    e.preventDefault();
    history.push('/add');
  }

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
                        <SearchEmp onFilter={this.onFilter} />
                      </div>

                      <hr />

                      {/* emp list */}
                      <button className="btn btn-primary pull-right" style={{marginLeft: '912px'}} onClick={this.onClickAdd}>
                          <i
                            className="fas fa-user-plus p-2"
                            style={{ cursor: "pointer", fontSize: "20px" }}
                          ></i>
                          Create
                        </button>
                      {this.state.loading ? (
                        <h1 className="text-center">Loading...</h1>
                      ) : this.state.empList.length ? (
                        <div className="container">
                       
                          <div
                            className="row"
                            style={{
                              display: "flex",
                            }}
                          >
                            {this.state.empList.map((emp, index) => {
                              return <EmpCard key={index} data={emp} />;
                            })}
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
                          <h1 className="mt-4">No Employees found...</h1>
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
