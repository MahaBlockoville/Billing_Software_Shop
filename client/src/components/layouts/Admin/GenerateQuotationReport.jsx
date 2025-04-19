
import React, { Component } from "react";
//import jsPDF from 'jspdf';
import axios from "axios";
import api from "../../../api";
import QuotationReportTemplate from "../QuotationReportTemplate";

class GenerateQuotationsReport extends Component {
  constructor() {
    super();
    this.state = {
        quotation_id: '',
        total: ''
    };
    this.reportTemplateRef = React.createRef();
  }


  componentDidMount = async () => {
    const quotationId = this.props.match.params.id;
    this.setState({quotation_id: quotationId});
    const quotationsData = await axios.get(process.env.REACT_APP_API_URL +`/api/quotation/getQuotationData/${quotationId}`);
    const branchName = quotationsData.data.product_list[0].branch;
    const branchData = await api.get(process.env.REACT_APP_API_URL +`/api/branch/getBranchDataByName/${branchName}`);
    console.log(branchData, 'Quotations');
    this.setState({
      branchName: branchData.data?.name,
      branchGst: branchData.data?.gst_number,
      branchAddress: branchData.data?.address,
      branchPhone: branchData.data?.phoneNo,
    });

    let total = 0;
    if(quotationsData.data.is_product === true) {
      quotationsData.data.procut_list && quotationsData.data.procut_list.forEach((emp) => {
        if(emp.selling_value) {
          total += parseInt(emp.selling_value);
        }
      });
    }else {
      quotationsData.data.product_list && quotationsData.data.product_list.forEach((emp) => {
        if(emp.selling_value) {
          total += (parseInt(emp.selling_value) - parseInt(emp.discount));
        }
      });
    }

    this.setState({ total });
    console.log(quotationsData.data, 'quotationsData')
    this.setState({
      ...quotationsData.data,
    });
  };

handleGeneratePdf = (e) => {
    e.preventDefault();
    window.print();
    /*const doc = new jsPDF({
            format: 'a4',
            unit: 'pt',
        });

        // Adding the fonts.
        doc.setFont('Canon', 'normal');
    doc.setFontSize(1);
    doc.setLineHeightFactor(0);
        doc.html(this.reportTemplateRef.current, {
            async callback(doc) {
                await doc.save('document');
            },
        });*/

  };

  render() {
    return (
        <div className="text-center">
        <input
        onClick={this.handleGeneratePdf}
        type="button"
        value="Invoice"
        className="btn"
        style={{backgroundColor: 'black', color: 'white'}}
        />
        <div ref={this.reportTemplateRef}>
        <QuotationReportTemplate {...this.state} />
        </div>
        </div>
    )
  }
}

export default GenerateQuotationsReport;
