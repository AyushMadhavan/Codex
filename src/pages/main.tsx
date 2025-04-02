"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ProblemsTable from "@/components/ProblemsTable/ProblemsTable";
import { color } from "framer-motion";

const HomePage: React.FC = () => {
  const [showProblemsTable, setShowProblemsTable] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    fade: true,
    arrows: true,
    appendDots: (dots: React.ReactNode) => (
      <div style={{ bottom: "-40px" }}>
        <ul className="flex justify-center space-x-2">{dots}</ul>
      </div>
    ),
    customPaging: () => (
      <div className="w-3 h-3 bg-gray-400 rounded-full hover:bg-blue-500 transition"></div>
    ),
  };

  const handleClick = (sectionId: string) => {
    console.log("Selected Section:", sectionId);
    setSelectedSection(sectionId);
    setShowProblemsTable(true);
  };

  const handleGoBack = () => {
    setShowProblemsTable(false);
    setSelectedSection(null); // Optional: Reset the selected section
  };

  return (
    <div className="h-[calc(100vh-100px)] w-h-screen flex flex-col items-center text-white">
      {!showProblemsTable ? (
        <div className="w-full flex flex-col items-center pt-16 pb-12">
          {/* Carousel */}
          <div className="w-full max-w-4xl p-6 mb-12 animate-fadeIn ">
            <Slider {...settings}>
              {[
                {
                  src: "/dynamic.png",
                  title: "Dynamic Programming",
                  description: "Optimize problem-solving by breaking problems into smaller subproblems.",
                  section: "section1",
                },
                {
                  src: "/maths.png",
                  title: "Basic Maths Problems",
                  description: "Strengthen your mathematical foundation with essential problem-solving techniques.",
                  section: "section4",
                },
                {
                  src: "/pattern.png",
                  title: "Linked List",
                  description: "Improve coding efficiency with logic-based pattern printing exercises.",
                  section: "section6",
                },
                {
                  src: "/stack.png",
                  title: "Stack & Queues",
                  description: "Understand stack and queue data structures and their real-world applications.",
                  section: "section2",
                },
                {
                  src: "/tree.png",
                  title: "Tree & Graph",
                  description: "Explore tree and graph algorithms for competitive programming and technical interviews.",
                  section: "section3",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  onClick={() => handleClick(item.section)}
                  className="flex items-center justify-between h-11 w-full bg-black backdrop-blur-lg  "
                >
                  <div className="relative">
                    <Image
                      src={item.src}
                      alt={`Slide ${index + 1}`}
                      width={500}
                      height={300}
                      className="w-full h-[250px] rounded-lg object-contain"
                      quality={100}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg"></div>
                  </div>
                  <div className="text-center mt-4">
                    <h3 className="text-xl font-bold text-white drop-shadow-md">{item.title}</h3>
                    <p className="text-sm text-gray-300 mt-2">{item.description}</p>
                  </div>
                </div>
              ))}
            </Slider>
          </div>

          {/* Cards Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-14 w-full max-w-6xl p-6 mb-12 animate-fadeIn">
            {[
              {
                title: "Dynamic Programming",
                description: "Master advanced problem-solving with dynamic programming techniques.",
                image: "/dynamic.png",
                section: "section1",
              },
              {
                title: "Arrays and hashing",
                description: "Solve real-world problems using programming logic and scenarios.",
                image: "/senario.webp",
                section: "section5",
              },
              {
                title: "Stack & Queues",
                description: "Understand the concepts of stack and queue data structures in depth.",
                image: "/stack.png",
                section: "section2",
              },
              {
                title: "Basic Maths Problems",
                description: "Enhance your mathematical skills with fundamental problem-solving questions.",
                image: "/maths.png",
                section: "section4",
              },
              {
                title: "Tree & Graph",
                description: "Explore the fundamentals of trees and graphs in computer science.",
                image: "/tree.png",
                section: "section3",
              },
              {
                title: "Linked List",
                description: "Learn to create logic-based patterns to improve coding efficiency.",
                image: "/pattern.png",
                section: "section6",
              },
            ].map((card, index) => (
              <div
                key={index}
                onClick={() => handleClick(card.section)}
                className="relative bg-gray-800 p-6 rounded-xl shadow-lg transition-transform transform hover:scale-105 hover:bg-gradient-to-br hover:from-teal-600 hover:to-blue-600 duration-500 cursor-pointer"
              >
                <div className="relative">
                  <Image
                    src={card.image}
                    alt={card.title}
                    width={100}
                    height={100}
                    className="w-full h-[150px] object-contain rounded-lg mb-4"
                    quality={100}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg"></div>
                </div>
                <h3 className="text-lg font-bold text-center text-white drop-shadow-md">{card.title}</h3>
                <p className="text-sm text-center text-gray-300 mt-2">{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <ProblemsTable section={selectedSection!} goBack={handleGoBack} />
      )}
    </div>
  );
};

export default HomePage;