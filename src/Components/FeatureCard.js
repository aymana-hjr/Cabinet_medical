import React from "react";

const FeatureCard = ({ icon, title, description, list }) => {
  return (
    <div className="group relative bg-white/80 p-8 rounded-xl shadow-lg hover:shadow-2xl border border-blue-200 transition-all duration-300 hover:-translate-y-2 hover:border-cyan-400 overflow-hidden backdrop-blur-md flex flex-col h-full">
      {/* Background decoration */}
      <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-gradient-to-r from-blue-200/30 to-cyan-200/30 rounded-full group-hover:scale-125 transition-all duration-500 opacity-40"></div>
      <div className="absolute right-12 bottom-12 w-8 h-8 bg-gradient-to-r from-blue-200/40 to-cyan-200/40 rounded-full group-hover:scale-150 transition-all duration-700 delay-100 opacity-40"></div>

      {/* Content */}
      <div className="relative z-10 flex-1">
        <div className="text-blue-500 mb-4 bg-blue-100/60 inline-flex p-3 rounded-xl group-hover:bg-cyan-100 transition-all duration-300">
          {icon}
        </div>
        <h3 className="text-xl font-bold mb-3 text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-blue-500 to-cyan-500 group-hover:from-cyan-500 group-hover:to-blue-700 transition-all duration-300">
          {title}
        </h3>
        <p className="text-gray-600 mb-3">{description}</p>
        {list && (
          <ul className="mb-4 space-y-1">
            {list.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-gray-700">
                <span className="mt-1 w-2 h-2 bg-blue-500 rounded-full inline-block"></span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* Hover show more indicator */}
      <div className="mt-4 flex items-center text-cyan-500 font-medium opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
        <span>Learn more</span>
        <svg
          className="w-4 h-4 ml-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M9 5l7 7-7 7"
          ></path>
        </svg>
      </div>
    </div>
  );
};

export default FeatureCard;
