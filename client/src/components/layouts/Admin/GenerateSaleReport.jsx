
import React, { Component } from "react";
//import jsPDF from 'jspdf';
import ReportTemplate from "../ReportTemplate";
import axios from "axios";
import api from "../../../api";

class GenerateSalesReport extends Component {
  constructor() {
    super();
    this.state = {
        sale_id: '',
        salesCount: '',
        total: '',
        loading: true,
    };
    this.reportTemplateRef = React.createRef();
  }


  componentDidMount = async () => {
    const saleId = this.props.match.params.id;
    this.setState({sale_id: saleId});
    const salesData = await axios.get(process.env.REACT_APP_API_URL +`/api/sale/getSaleData/${saleId}`);
    const branchName = salesData.data.branch ? salesData.data.branch : salesData.data.is_product === true ? salesData.data.procut_list[0].branch : salesData.data.product_list[0].branch;
    const branchData = await api.get(process.env.REACT_APP_API_URL +`/api/branch/getBranchDataByName/${branchName}`);
    const salesCount = await api.get(process.env.REACT_APP_API_URL +`/api/sale/getSaleCount`);
    console.log(branchData, 'Sales');
    this.setState({
      branchAdminId: branchData.data?.adminid,
      branchName: branchData.data?.name,
      branchGst: branchData.data?.gst_number,
      branchAddress: branchData.data?.address,
      branchPhone: branchData.data?.phoneNo,
      salesCount: salesCount.data
    });

    let total = 0;
    if(salesData.data.is_product === true) {
      salesData.data.procut_list && salesData.data.procut_list.forEach((emp) => {
        if(emp.selling_value) {
          total += parseInt(emp.selling_value);
        }
      });
    }else {
      salesData.data.product_list && salesData.data.product_list.forEach((emp) => {
        if(emp.selling_value) {
          total += (parseInt(emp.selling_value) - parseInt(emp.discount));
        }
      });
    }

    this.setState({ total });
    console.log(salesData.data, 'salesData')
    this.setState({ ...salesData.data, loading: false }); // ← set loading false here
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
    const { loading } = this.state;
  
    return (
      <div className="text-center">
        <input
          onClick={this.handleGeneratePdf}
          type="button"
          value="Invoice"
          className="btn"
          style={{ backgroundColor: 'black', color: 'white' }}
        />
        {!loading && (   // ← only render when data is ready
          <div ref={this.reportTemplateRef}>
            <ReportTemplate {...this.state} />
          </div>
        )}
      </div>
    );
  }
}

export default GenerateSalesReport;
