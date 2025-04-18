import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../context";
import AdminSidePanel from "./Admin/AdminSidePanel";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../assets/images/noEmp.png";
import "toasted-notes/src/styles.css";
import { createHashHistory } from "history";
import api from "../../api";
export const history = createHashHistory();

//import "../../../assets/add-category/addCategory.css";

export default class QuotationList extends Component {
  constructor() {
    super();

    this.state = {
      itemList: [],
      loading: true,
    };
  }

  componentDidMount = async () => {    
    const itemList = await api.get(
      process.env.REACT_APP_API_URL + "/api/admin/getQuotationList"
    );
    console.log("List: ", itemList);
    this.setState({
      itemList: itemList.data.data,
      loading: false,
    });
  };

  // to filter data according to search criteria
  onFilter = (itemList) => {
    this.setState({ itemList });
  };

  render() {
    return (
      <Consumer>
        {(value) => {
          const token = localStorage.getItem("auth-token");

          if (!token) return <Redirect to="/login" />;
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
                      <h3>Quotation</h3>
                      <hr />
                      
                    <button className="btn btn-primary my-2" onClick={this.downloadCSV}>
                      Download
                    </button>                      
                    <hr />

                      {/* branch list */}
                      {this.state.loading ? (
                        <h1 className="text-center">Loading...</h1>
                      ) : this.state.itemList.length ? (
                        <div className="container">
                          <div className="row" style={{ display: "flex" }}>
                            <div className="table table-striped sortable">
                              <table className="inputTable searchable sortable">
                                <thead>
                                  <tr>
                                    <th>Date</th>
                                    <th>Details</th>
                                    <th>Branch</th>
                                    <th>Type</th>
                                    <th>Credit</th>
                                    <th>Debit</th>
                                    <th></th>
                                    <th></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {this.state.itemList.map((data, index) => {
                                    const isSale = data.product_list;
                                    const brandLabel = isSale
                                      ? data.product_list?.selectionOption?.label
                                      : data.label;
                      
                                    const branch = isSale ? data.product_list?.branch : data.branch;
                      
                                    const date = data.dol || data.dos;
                      
                                    return (
                                      <tr key={index}>
                                        <td>{date}</td>
                                        <td style={{ wordWrap: 'break-word', whiteSpace: 'normal', maxWidth: '400px' }}>  
                                          {brandLabel}  
                                        </td>  
                                        <td>{branch}</td>
                                        <td>{data.payment_type}</td>

                                        <td>{data.product_list ? 
                                        (data.payment_type === 'EMI'|| data.payment_type === 'Credit') 
                                        ?
                                        (data?.tenure - data.product_list?.discount)  
                                        :
                                        (data.product_list?.selling_value - data.product_list?.discount) 
                                        : ''}</td>
                                        <td>{data.debit_amount}</td>
                                        <td></td>
                                        <td></td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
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
                          <h1 className="mt-4">No Category found...</h1>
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
