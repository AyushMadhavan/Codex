"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ProblemsTable from "@/components/ProblemsTable/ProblemsTable";

const HomePage: React.FC = () => {
  const [showProblemsTable, setShowProblemsTable] = useState(false);
  const router = useRouter();

  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
  };

  const handleClick = () => {
    setShowProblemsTable(true);
  };

  return (
    <div className="min-h-screen w-sreen flex flex-col items-center justify-top text-white">
      {!showProblemsTable ? (
        <>
          {/* Carousel */}
          <div className="w-[800px] h-[300px] p-4 mb-12">
          <Slider {...settings}>
              {[
                { src: "/dynamic.png", title: "Dynamic Programming", description: "Optimize problem-solving by breaking problems into smaller subproblems." },
                { src: "/maths.png", title: "Basic Maths Problems", description: "Strengthen your mathematical foundation with essential problem-solving techniques." },
                { src: "/pattern.png", title: "Pattern Generation", description: "Improve coding efficiency with logic-based pattern printing exercises." },
                { src: "/stack.png", title: "Stack & Queues", description: "Understand stack and queue data structures and their real-world applications." },
                { src: "/tree.png", title: "Tree & Graph", description: "Explore tree and graph algorithms for competitive programming and technical interviews." },
              ].map((item, index) => (
                <div
                  key={index}
                  onClick={handleClick}
                  className="cursor-pointer transition-transform transform "
                >
                  <Image
                    src={item.src}
                    alt={`Slide ${index + 1}`}
                    width={500}
                    height={300}
                    className="w-full h-[250px] rounded-lg object-contain"
                    quality={100}
                  />
                  <div className="text-center">
                    <h3 className="text-lg font-bold">{item.title}</h3>
                    <p className="text-sm">{item.description}</p>
                  </div>
                </div>
              ))}
            </Slider>
          </div>

          {/* Cards Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-20 mt-12">
            {[
              { title: "Dynamic Programming", description: "Master advanced problem-solving with dynamic programming techniques.", image: "/dynamic.png" },
              { title: "Basic Maths Problems", description: "Enhance your mathematical skills with fundamental problem-solving questions.", image: "/maths.png" },
              { title: "Stack & Queues", description: "Understand the concepts of stack and queue data structures in depth.", image: "/stack.png" },
              { title: "Scenario-Based Programming", description: "Solve real-world problems using programming logic and scenarios.", image: "/senario.webp" },
              { title: "Tree & Graph", description: "Explore the fundamentals of trees and graphs in computer science.", image: "/tree.png" },
              { title: "Pattern Generation", description: "Learn the essentials of building modern, responsive websites.", image: "/pattern.png" },
            ].map((card, index) => (
              <div
                key={index}
                onClick={handleClick}
                className="bg-gray-800 p-6 rounded-lg shadow-lg transition-transform transform hover:scale-105 hover:bg-gray-700 duration-500"
              >
                <Image
                  src={card.image}
                  alt={card.title}
                  width={100}
                  height={100}
                  className="w-full h-[150px] object-contain rounded-lg mb-4"
                  quality={100}
                />
                <h3 className="text-lg font-bold text-center">{card.title}</h3>
                <p className="text-sm text-center">{card.description}</p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <ProblemsTable />
      )}
    </div>
  );
};

export default HomePage;
