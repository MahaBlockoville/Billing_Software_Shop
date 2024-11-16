import React from "react";
import { Spring } from "react-spring/renderprops";
import checkList from "../../assets/images/checklist.svg";
import "../../assets/about-styles/about.css";

export default function About() {
  return (
    <div className="container mt-5">
      <div className="row m-0">
        <Spring
          from={{ opacity: 0 }}
          to={{ opacity: 1 }}
          config={{ duration: 300 }}
        >
          {(props) => (
            <div style={props}>
              <div className="col-3 col-sm-9 ">
                <h1 style={{ fontWeight: "lighter mt-5" }}>
                  <span className="font-italic">Company Name: GetEasyTech</span>
                </h1>
                <p className="lead font-italic">
                  One stop software to manage your bills
                </p>
                <h1 className="font-italic">Overview</h1>
                <p className="mb-1 font-italic">
                  GetEasyTech is a leading software development company specializing in creating innovative solutions for businesses across various industries.
                  <br/> With a team of skilled engineers, designers, and project managers, we strive to deliver cutting-edge software products tailored to meet the unique needs of our clients.
                </p>
                <h1 className="font-italic">Services:</h1>
                <h3 className="font-italic">Custom Software Development:</h3>
                <p className="mb-1 font-italic">We design and develop bespoke software solutions from scratch, tailored to fit the specific requirements and goals of our clients.</p>
                <h3 className="font-italic">Mobile App Development:</h3>
                <p className="mb-1 font-italic">Our team crafts intuitive and feature-rich mobile applications for iOS and Android platforms, helping businesses reach their customers on the go.</p>
                <h3 className="font-italic">Web Development:</h3>
                <p className="mb-1 font-italic">We create dynamic and responsive websites, utilizing the latest technologies and frameworks to ensure optimal performance and user experience.</p>
                <h3 className="font-italic">UI/UX Design:</h3>
                <p className="mb-1 font-italic">Our designers focus on creating engaging and user-friendly interfaces that enhance usability and drive customer satisfaction.</p>
                <h3 className="font-italic">Software Consulting:</h3>
                <p className="mb-1 font-italic">We offer expert advice and guidance on software architecture, technology selection, and project management to help clients make informed decisions and achieve their objectives.</p>

                <h3 className="font-italic">Technologies:</h3>

                <p className="mb-1 font-italic">
                - Frontend: HTML5, CSS3, React, Angular,
                </p>
                <p className="mb-1 font-italic">
                - Backend: Node.js
                </p>
                <p className="mb-1 font-italic">
                - Mobile: React Native
                </p>
                <p className="mb-1 font-italic">
                - Databases: MySQL, PostgreSQL, MongoDB,
                </p>
                
                <p className="mb-1 font-italic">
                - Cloud Services: AWS, Google Cloud Platform
                </p>

                <h2 className="font-italic">Clients:</h2>

                <p className="mb-1 font-italic">
                Our diverse clientele includes startups, small and medium-sized enterprises (SMEs), and large corporations spanning industries such as healthcare, finance, e-commerce, education, and more. We are committed to building long-term partnerships and delivering value-driven solutions that drive business growth and success.
                </p>
                <h2 className="font-italic">Mission Statement:</h2>
                <p className="mb-1 font-italic">
                At GetEasyTech, our mission is to empower businesses with innovative software solutions that streamline operations, enhance productivity, and drive growth. We are dedicated to delivering excellence through continuous learning, collaboration, and a customer-centric approach.
                </p>
                <p className="mb-1 font-italic">
                Feel free to customize this template according to your company's specifics!
                </p>

              </div>

              <div className="col" style={{opacity: 0.4}}>
                <img className="aboutSVG" src={checkList} alt="" />
              </div>
            </div>
          )}
        </Spring>
      </div>
    </div>
  );
}
