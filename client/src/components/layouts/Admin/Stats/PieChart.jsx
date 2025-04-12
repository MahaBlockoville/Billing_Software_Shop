import React, { Component } from "react";
import { Pie } from "react-chartjs-2";
import api from "../../../../api";

export default class PieChart extends Component {
  constructor() {
    super();

    this.state = {
      inwardList: [],

      // pie chart
      labels: [],
      datasets: [
        {
          label: "InWard",
          backgroundColor: ["#cbb4ca", "#A8DCD9"],
          borderColor: "white",
          data: [],
        },
      ],
    };
  }

  componentDidMount = async () => {
    const stock=  ['firstPurchase', 'secondPurchase'];
    api.get(process.env.REACT_APP_API_URL +"/api/inward/getInWardList?stock=" + stock).then((inwardList) => {
      console.log("Pie chart Inward list", inwardList);
      this.setState({ inwardList: inwardList.data }, () => {
        this.onFilterBranch();
      });      
    });
  };

  onFilterBranch = () => {
    const branchDict = {};
  
    this.state.inwardList.forEach((item) => {
      const branch = item.branch;
      if (!branchDict[branch]) {
        branchDict[branch] = 1;
      } else {
        branchDict[branch]++;
      }
    });
  
    console.log("Branch grouped data: ", branchDict);
  
    const labels = [];
    const data = [];
  
    for (const branch in branchDict) {
      labels.push(branch);
      data.push(branchDict[branch]);
    }
  
    const datasets = [
      {
        label: "InWard",
        backgroundColor: ["#cbb4ca", "#A8DCD9", "#FAD4D4", "#9AE3D3", "#E2C2B3"],
        borderColor: "white",
        data: data,
      },
    ];
  
    this.setState({ labels, datasets });
  };
  
  render() {
    return (
      <div
        className="chartContainer"
        style={{ height: "250px", padding: "10px" }}
      >
        <Pie
          data={this.state}
          options={{
            title: {
              display: true,
              text: "Inward Product Count by Branch",
              fontSize: 20,
              position: "bottom",
            },
            legend: {
              display: true,
              position: "left",
            },
            maintainAspectRatio: false,
          }}
        />
      </div>
    );
  }
}
