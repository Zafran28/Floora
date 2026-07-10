"use client";

import { PuffLoader } from "react-spinners";

const Loading = () => {
  return (
    <div className="w-full h-full backdrop-blur flex items-center justify-center ">
      <PuffLoader size={40} color="#10B981" />
    </div>
  );
};

export default Loading;
