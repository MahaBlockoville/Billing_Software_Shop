import axios from "axios";
import React, { Component } from "react";
import { Link } from "react-router-dom";
import "../../../assets/side-panel-styles/sidePanel.css";

export default class SidePanel extends Component {
  constructor() {
    super();

    this.state = {
      admin: undefined,
    };
  }

  componentDidMount = async () => {
    try {
      const token = localStorage.getItem("auth-token");
      const tokenRes = await axios.post(process.env.REACT_APP_API_URL +"/api/admin/tokenIsValid", null, {
        headers: { "x-auth-token": token },
      });

      if (tokenRes.data) {
        //logged in
        const adminRes = await axios.get(process.env.REACT_APP_API_URL +"/api/admin", {
          headers: { "x-auth-token": token },
        });
        console.log("admin profile: ", adminRes.data.user);
        this.setState({
          admin: adminRes.data.user,
        });
      }
    } catch (e) {
      console.log(e);
    }
  };

  render() {
    const currLocation = window.location.href.split("#/")[1];
    return (
      <div className="mt-4 container-fluid">
        {/* stats*/}
        <Link to="/statistics" style={{ textDecoration: "none" }}>
          <li className="list-group-item text-dark border-0 my-1 myList">
            <i
              className="fas fa-chart-bar mr-4"
              style={{ fontSize: "20px" }}
            ></i>{" "}
            {currLocation === "statistics" || currLocation === "" ? (
              <b>Home</b>
            ) : (
              "Home"
            )}
          </li>
        </Link>

        <ul className="nav flex-column flex-nowrap">
          {
            this.state.admin && (this.state.admin.role === "admin") && 
            <li className="nav-item">
            <a className="nav-link list-group-item text-dark border-0 my-1 myList collapsed" href="#submenu1" data-toggle="collapse" data-target="#submenu1">
            <i
                    className="fa fa-tasks mr-4"
                    style={{ fontSize: "20px" }}
                  ></i> 
            Manage
            </a>
            <div className="collapse" id="submenu1" aria-expanded="false">
              <ul className="flex-column pl-2 nav list-group">
              <Link to="/viewBranches" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fas fa-code-branch mr-4"
                style={{ fontSize: "20px" }}></i>
                  {currLocation === "addBranch" ? <b>Branch</b> : "Branch"}
                </li>
              </Link>
                  <Link to="/viewEmployees" style={{ textDecoration: "none" }}>
                  <li className="list-group-item text-dark border-0 my-1 myList nav-item">
                  <i class="fas fa-users mr-4"
                  style={{ fontSize: "20px" }}></i>
                  {currLocation === "viewEmployees" ? (
                      <b>Employee</b>
                    ) : (
                      "Employee"
                    )}
                  </li>
                </Link>                
                <Link to="/viewSupplier" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fas fa-industry mr-4"
                style={{ fontSize: "20px" }}></i>
                {currLocation === "viewSupplier" ? <b>Supplier</b> : "Supplier"}
                </li>
              </Link>              
                <Link to="/viewCategory" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fas fa-clipboard mr-4"
                style={{ fontSize: "20px" }} aria-hidden="true"></i>
                  {currLocation === "/viewCategory" ? <b>Category</b> : "Category"}
                </li>
              </Link>  
              <Link to="/viewLabel" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fas fa-clipboard mr-4"
                style={{ fontSize: "20px" }} aria-hidden="true"></i>
                  {currLocation === "/viewLabel" ? <b>Label</b> : "Label"}
                </li>
              </Link>                            
              <Link to="/viewProduct" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fa fa-product-hunt mr-4"
                style={{ fontSize: "20px" }} aria-hidden="true"></i>
                  {currLocation === "viewProduct" ? <b>Product</b> : "Product"}
                </li>
              </Link>
              <Link to="/viewStockTransfer" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fas fa-clipboard mr-4"
                style={{ fontSize: "20px" }} aria-hidden="true"></i>
                  {currLocation === "/viewStockTransfer" ? <b>Stock Transfer</b> : "Stock Transfer"}
                </li>
              </Link>                                         
              </ul>
            </div>
          </li>
          }

        </ul>

        <ul className="nav flex-column flex-nowrap">
          <li className="nav-item">
            <a className="nav-link list-group-item text-dark border-0 my-1 myList collapsed" href="#submenu2" data-toggle="collapse" data-target="#submenu2">
            <i
                    className="fas fa-box-open	 mr-4"
                    style={{ fontSize: "20px" }}
                  ></i> 
            Stock
            </a>
            <div className="collapse" id="submenu2" aria-expanded="false">
              <ul className="flex-column pl-2 nav list-group">
                <Link to="/viewInWards/firstPurchase?page=1" style={{ textDecoration: "none" }}>
                <li className="list-group-item text-dark border-0 my-1 myList nav-item">
                <i class="fas fa-cart-arrow-down mr-4"
                style={{ fontSize: "13px" }}></i>
                {currLocation === "viewInWards/firstPurchase" ? (
                    <b>Purchase</b>
                  ) : (
                    "Purchase"
                  )}
                </li>
              </Link>
                <Link to="/viewInWards/secondPurchase?page=1" style={{ textDecoration: "none" }} >
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fas fa-cart-plus mr-2"
                style={{ fontSize: "11px" }}></i>
                {currLocation === "viewInWards/secondPurchase" ? <b>Second Purchase</b> : "Second Purchase"}
                </li>
              </Link>
                <Link to="/viewInWards/purchaseReturn?page=1" style={{ textDecoration: "none" }} >
                  <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                    <i class="fas fa-undo mr-2"
                      style={{ fontSize: "11px" }} ></i>
                    {currLocation === "viewInWards/purchaseReturn" ? <b>Purchase Return</b> : "Purchase Return"}
                  </li>
                </Link>
                <Link to="/viewInWards/secondReturn?page=1" style={{ textDecoration: "none" }} >
                  <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                    <i class="fa fa-undo mr-4"
                      style={{ fontSize: "13px" }} aria-hidden="true"></i>
                    {currLocation === "viewInWards/secondReturn" ? <b>Second Return</b> : "Second Return"}
                  </li>
                </Link>
              </ul>
            </div>
          </li>
        </ul>



        <ul className="nav flex-column flex-nowrap">
          <li className="nav-item">
            <a className="nav-link list-group-item text-dark border-0 my-1 myList collapsed" href="#submenu3" data-toggle="collapse" data-target="#submenu3">
            <i
                    className="fas fa-cash-register	 mr-4"
                    style={{ fontSize: "20px" }}
                  ></i> 
            Sale
            </a>
            <div className="collapse" id="submenu3" aria-expanded="false">
              <ul className="flex-column pl-2 nav list-group">
              <Link to="/quotation" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fas fa-cart-plus mr-2"
                style={{ fontSize: "11px" }}></i>
                {currLocation === "quotation" ? <b>Quotation</b> : "Quotation"}
                </li>
              </Link>
                <Link to="/viewSales/wgst" style={{ textDecoration: "none" }}>
                <li className="list-group-item text-dark border-0 my-1 myList nav-item">
                <i class="fas fa-cart-arrow-down mr-4"
                style={{ fontSize: "13px" }}></i>
                {currLocation === "viewSales/wgst" ? (
                    <b>Bill W GST</b>
                  ) : (
                    "Bill W GST"
                  )}
                </li>
              </Link>
                <Link to="/viewSales/wogst" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fas fa-cart-plus mr-2"
                style={{ fontSize: "11px" }}></i>
                {currLocation === "viewSales/wogst" ? <b>Bill WO GST</b> : "Bill WO GST"}
                </li>
              </Link>
              <Link to="/viewSales/return" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fas fa-undo mr-2"
                style={{ fontSize: "11px" }}></i>
                  {currLocation === "viewSales/return" ? <b>Sale Return</b> : "Sale Return"}
                </li>
              </Link>
              {/* <Link to="#" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                <i class="fa fa-undo mr-4"
                style={{ fontSize: "13px" }} aria-hidden="true"></i>
                  {currLocation === "#" ? <b>Quotation</b> : "Quotation"}
                </li>
              </Link> */}
              </ul>
            </div>
          </li>
        </ul>

        <ul className="nav flex-column flex-nowrap">
          <li className="nav-item">
            <a className="nav-link list-group-item text-dark border-0 my-1 myList collapsed" href="#submenu4" data-toggle="collapse" data-target="#submenu4">
            <i
                    className="fas fa-clipboard-list	 mr-4"
                    style={{ fontSize: "20px" }}
                  ></i> 
            Report
            </a>
            <div className="collapse" id="submenu4" aria-expanded="false">
              <ul className="flex-column pl-2 nav list-group">
              <Link to="/dayBook" style={{ textDecoration: "none" }}>
                <li className="list-group-item text-dark border-0 my-1 myList nav-item">
                  <i className="fas fa-book mr-3" style={{ fontSize: "13px" }}></i>
                  {currLocation === "dayBook" ? <b>Day Close</b> : "Day Close"}
                </li>
              </Link> 
              <Link to="/payroll" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                  <i className="fas fa-chart-line mr-3" style={{ fontSize: "13px" }}></i>
                  {currLocation === "payroll" ? <b>Profit/Loss</b> : "Profit/Loss"}
                </li>
              </Link>              
              {
            this.state.admin && (this.state.admin.role === "admin") && 
              <Link to="/incentiveReport" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                  <i className="fas fa-hand-holding-usd mr-3" style={{ fontSize: "13px" }}></i>
                  {currLocation === "incentiveReport" ? <b>Incentive</b> : "Incentive"}
                </li>
              </Link>
              }
              {
            this.state.admin && (this.state.admin.role === "admin") && 
              <Link to="/supplierReport" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                  <i className="fas fa-hand-holding-usd mr-3" style={{ fontSize: "13px" }}></i>
                  {currLocation === "supplierReport" ? <b>Supplier</b> : "Supplier"}
                </li>
              </Link>
            }
              <Link to="/creditReport" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                  <i className="fas fa-hand-holding-usd mr-3" style={{ fontSize: "13px" }}></i>
                  {currLocation === "creditReport" ? <b>Credit</b> : "Credit"}
                </li>
              </Link>

              <Link to="/bankLedger" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                  <i className="fas fa-university mr-3" style={{ fontSize: "13px" }}></i>
                  {currLocation === "bankLedger" ? <b>Bank Ledger</b> : "Bank Ledger"}
                </li>
              </Link>

              <Link to="/stockReport" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                  <i className="fas fa-boxes mr-3" style={{ fontSize: "13px" }}></i>
                  {currLocation === "stockReport" ? <b>Stock</b> : "Stock"}
                </li>
              </Link>

              <Link to="/saleReport" style={{ textDecoration: "none" }}>
                <li className="nav-item list-group-item text-dark border-0 my-1 myList">
                  <i className="fas fa-receipt mr-3" style={{ fontSize: "13px" }}></i>
                  {currLocation === "saleReport" ? <b>Sale</b> : "Sale"}
                </li>
              </Link>       
              </ul>
            </div>
          </li>
        </ul>
          {/* payroll 
          <Link to="/payroll" style={{ textDecoration: "none" }}>
            <li className="list-group-item text-dark border-0 my-1 myList">
              <i
                className="fas fa-file-invoice mr-4"
                style={{ fontSize: "20px" }}
              ></i>{" "}
              {currLocation === "payroll" ? <b>Payroll</b> : "Payroll"}
            </li>
          </Link>
        */}
          {/* Active loans 
          <Link to="/activeLoans" style={{ textDecoration: "none" }}>
            <li className="list-group-item text-dark border-0 my-1 myList">
              <i
                className="fas fa-hand-holding-usd mr-4"
                style={{ fontSize: "20px" }}
              ></i>
              {currLocation === "activeLoans" ? (
                <b>Active Loans</b>
              ) : (
                "Active Loans"
              )}
            </li>
          </Link>
          */}
          {/* options 
          <Link to="/options" style={{ textDecoration: "none" }}>
            <li className="list-group-item text-dark border-0 my-1 myList">
              <i
                className="fas fa-sliders-h mr-4"
                style={{ fontSize: "20px" }}
              ></i>
              {currLocation === "options" ? <b>Options</b> : "Options"}
            </li>
          </Link>
          
        </ul>*/}
      </div>
    );
  }
}
