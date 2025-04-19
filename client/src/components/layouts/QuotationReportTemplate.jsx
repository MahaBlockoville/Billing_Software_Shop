import React, { Component } from "react";
import "../../assets/billTemplate.css";
import { ToWords } from "to-words";
import moment from "moment";

const toWords = new ToWords();
let body = document.querySelector("body");

body.style.setProperty("-webkit-print-color-adjust", "exact");

class QuotationReportTemplate extends Component {
  constructor() {
    super();
    this.state = {
      ...this.props,
    };
  }

  render() {
    return (
      <div className="bill-template">
        <table
          className="table"
          style={{
            border: "3px solid black",
            WebkitPrintColorAdjust: "exact",
            printColorAdjust: "exact",
          }}
        >
          
          <tr
            style={{
              border: "3px solid black",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
            }}
          ></tr>
          <tr
            style={{
              border: "3px solid black",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
            }}
          >
            <td
              className="header-cell"
              id="header-cell"
              colspan="2"
              rowspan="2"
              style={{
                border: "3px solid black",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              <div
                className="header_cell_shop_details"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  fontSize: "17px",
                  fontWeight: "bolder",
                }}
              >
                <div>Buyer Details:</div>
                <div
                  id="Buyer Details"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    fontSize: "17px",
                    fontWeight: "normal",
                  }}
                >
                  <div>{this.props.name} </div>
                  <div> {this.props.address} </div>
                  <div>Ph: {this.props.phone}</div>
                  <div>GSTIN: {this.props?.gst_number}</div>
                </div>
              </div>
            </td>
            <td
              className="header-cell"
              id="header-cell2"
              colspan="5"
              rowspan="2"
              style={{
                border: "3px solid black",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
             
              <div className="header_cell_shop_details">
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    fontSize: "17px",
                    fontWeight: "bold",
                  }}
                >
                  {this.props.branchName}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    fontSize: "17px",
                    fontWeight: "normal",
                  }}
                >
                  {this.props.branchAddress}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    fontSize: "17px",
                    fontWeight: "normal",
                  }}
                >
                  Ph: {this.props.branchPhone}{" "}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    fontSize: "17px",
                    fontWeight: "normal",
                  }}
                >
                  GSTIN: {this.props.branchGst}{" "}
                </div>
              </div>
            
              <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    fontSize: "17px",
                    fontWeight: "normal",
                  }}
                >
                  Date: {moment(this.props.doq).format("DD MMM YYYY")}
              </div>
            </td>
          </tr>
          <tr
            style={{
              border: "3px solid black",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
            }}
          ></tr>
          <tr
            style={{
              alignItems: "flex-start",
              fontSize: "17px",
              fontWeight: "bold",
              border: "3px solid black",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
            }}
          >
            <td
              style={{
                border: "3px solid black",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              NO
            </td>
            <td
              className="item_cell"
              style={{
                border: "3px solid black",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              ITEM
            </td>
            <td
              style={{
                border: "3px solid black",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              HSN
            </td>
            <td
              style={{
                border: "3px solid black",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              QTY
            </td>
            <td
              style={{
                border: "3px solid black",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              RATE
            </td>
            <td
              style={{
                border: "3px solid black",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              GST%
            </td>
            <td
              style={{
                border: "3px solid black",
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              AMOUNT
            </td>
          </tr>
          {this.props.is_product !== true &&
            this.props.product_list &&
            this.props.product_list.map((data, index) => {
              return (
                <>
                  <tr
                    className="bold"
                    key={index}
                    style={{
                      //backgroundImage: `url(${local})`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "center",
                      //border: '3px solid black',
                      WebkitPrintColorAdjust: "exact",
                      printColorAdjust: "exact",
                      //filter: 'opacity(30%)',
                      //fontWeight: 'bold',
                      fontSize: "18px",
                      height: "100px",
                      backgroundSize: "400px",
                    }}
                  >
                    <td
                      style={{
                        border: "3px solid black",
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    >
                      {" "}
                      {index + 1}{" "}
                    </td>
                    <td
                      className="item_cell"
                      style={{
                        border: "3px solid black",
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    >
                      <div>
                        {data.selectionOption && data.selectionOption.label}
                        {data.gst_number
                          ? " -  GST NUMBER: " + data.gst_number
                          : ""}
                      </div>
                      <br />
                      <div>CGST {data.gst_percentage / 2} %</div>
                      <br />
                      <div>SGST {data.gst_percentage / 2} %</div>
                      <br />
                      <div>Discount</div>
                    </td>
                    <td
                      style={{
                        border: "3px solid black",
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    ></td>
                    <td
                      style={{
                        border: "3px solid black",
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    >
                      1
                    </td>
                    <td
                      style={{
                        border: "3px solid black",
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    >
                      {parseFloat(
                        data.selling_value -
                          (data.selling_value -
                            data.selling_value /
                              (1 + data.gst_percentage / 100))
                      ).toFixed(2)}
                    </td>
                    <td
                      style={{
                        border: "3px solid black",
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    >
                      {data.gst_percentage}
                    </td>
                    <td
                      style={{
                        border: "3px solid black",
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    >
                      <div>
                        {parseFloat(
                          data.selling_value -
                            (data.selling_value -
                              data.selling_value /
                                (1 + data.gst_percentage / 100))
                        ).toFixed(2)}
                      </div>
                      <br />
                      <div>
                        {parseFloat(
                          (data.selling_value -
                            data.selling_value /
                              (1 + data.gst_percentage / 100)) /
                            2
                        ).toFixed(2)}
                      </div>
                      <br />
                      <div>
                        {parseFloat(
                          (data.selling_value -
                            data.selling_value /
                              (1 + data.gst_percentage / 100)) /
                            2
                        ).toFixed(2)}
                      </div>
                      <br />
                      <div>{parseFloat(data.discount).toFixed(2)}</div>
                    </td>
                  </tr>
                </>
              );
            })}
          <tr
            style={{
              alignItems: "flex-start",
              fontSize: "17px",
              fontWeight: "bold",
              border: "3px solid black",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
            }}
          >
            <td
              style={{
                border: "3px solid black",
                alignItems: "flex-start",
                fontSize: "17px",
                fontWeight: "normal",
              }}
              colspan="3"
            >
              Total Amount
            </td>
            <td
              style={{
                border: "3px solid black",
                alignItems: "flex-start",
                fontSize: "17px",
                fontWeight: "normal",
              }}
            ></td>
            <td
              style={{
                border: "3px solid black",
                alignItems: "flex-start",
                fontSize: "17px",
                fontWeight: "normal",
              }}
            ></td>
            <td
              style={{
                border: "3px solid black",
                alignItems: "flex-start",
                fontSize: "17px",
                fontWeight: "normal",
              }}
            ></td>
            <td
              style={{
                border: "3px solid black",
                alignItems: "flex-start",
                fontSize: "17px",
                fontWeight: "normal",
              }}
            >
              {this.props.total + ".00"}
            </td>
          </tr>
          <tr
            style={{
              alignItems: "flex-start",
              fontSize: "17px",
              fontWeight: "bold",
              border: "3px solid black",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
            }}
          >
            <td
              colspan="8"
              style={{
                border: "3px solid black",
                alignItems: "flex-start",
                fontSize: "17px",
                fontWeight: "normal",
              }}
            >
              {" "}
              Amount In Words:{" "}
              <div>{this.props.total && toWords.convert(this.props.total)}</div>
            </td>
          </tr>
        </table>

        <div
          className="signature"
          style={{
            display: "flex",
            justifyContent: "space-around",
            marginTop: "20px",
            fontWeight: "bold",
          }}
        >
          <div>Received Signature: </div>
          <div> For Buyer Signature: </div>
        </div>
        <div
          className="signature2"
          style={{
            display: "flex",
            justifyContent: "space-around",
            marginTop: "75px",
            fontWeight: "bold",
            marginLeft: "170px",
          }}
        >
          <div></div>
          <div>Authorized Signature:</div>
        </div>

        <div className="footer">
          Thank you for your business. This is a computer-generated invoice.
        </div>
      </div>
    );
  }
}

export default QuotationReportTemplate;
